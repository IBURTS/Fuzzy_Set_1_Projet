
from pathlib import Path

import pandas as pd
from fastapi import HTTPException
from fuzzy_model import (
    rank_destinations_for_user,
    cities,
    question_types
)
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from typing import Any
from pydantic import BaseModel

app = FastAPI(title="Sillage API")

class RecommendationRequest(BaseModel):
    personality: dict[str, Any]
    trip: dict[str, Any]
    profile_details: dict[str, Any]
    trip_details: dict[str, Any]


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8443"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

DATA_PATH = (
    Path(__file__).resolve().parent
    / "cities.csv"
)

cities = pd.read_csv(DATA_PATH)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/destinations")
def get_destinations():
    return {
        "count": len(cities),
        "destinations": [
            {
                "id": row["destination_id"],
                "name": row["city"],
                "country": row["country"],
            }
            for _, row in cities.iterrows()
        ],
    }



@app.post("/recommendations")
def receive_recommendations(request: RecommendationRequest):

    personality = request.personality
    trip = request.trip
    trip_details = request.trip_details

    # 1. Check questionnaire completeness
    expected_personality = {
        theme
        for theme, types in question_types.items()
        if types["P"] is not None
    }

    expected_trip = {
        theme
        for theme, types in question_types.items()
        if types["T"] is not None
    }

    personality_complete = (
        set(personality) == expected_personality
    )

    trip_complete = (
        set(trip) == expected_trip
    )

    if not personality_complete or not trip_complete:
        raise HTTPException(
            status_code=422,
            detail="Incomplete questionnaire answers"
        )

    # 2. Check essential trip information
    try:
        travellers = trip_details["number_of_travellers"]
        ages = trip_details["traveller_ages"]
        duration = trip_details["duration_days"]

        if (
            type(travellers) is not int
            or travellers < 1
            or type(duration) is not int
            or duration < 1
            or not isinstance(ages, list)
            or len(ages) != travellers
            or any(
                type(age) is not int or age < 1 or age > 120
                for age in ages
            )
        ):
            raise ValueError("Invalid trip details")

    except (KeyError, TypeError, ValueError) as exc:
        raise HTTPException(
            status_code=422,
            detail="Invalid trip details"
        ) from exc

    # 3. Run the fuzzy recommendation engine
    try:
        ranking, diagnostics = rank_destinations_for_user(
            personality=personality,
            trip=trip,
            trip_details=trip_details
        )

    except (ValueError, TypeError, KeyError) as exc:
        raise HTTPException(
            status_code=422,
            detail="Invalid model inputs"
        ) from exc

    # 4. Keep destinations with valid scores
    eligible = ranking[
        ranking["suitability_score"].notna()
        & ~ranking["status"].isin([
            "excluded_over_budget",
            "insufficient_data"
        ])
    ]

    top_three = eligible.head(3)

    # 5. Here prepare a JSON response
    recommendations = []

    for _, row in top_three.iterrows():

        city_record = cities[
            cities["city"] == row["City"]
        ].iloc[0]

        recommendations.append({
            "id": str(city_record["destination_id"]),
            "name": str(row["City"]),
            "country": str(city_record["country"]),
            "suitability_score": round(
                float(row["suitability_score"]), 2
            ),
            "status": str(row["status"]),
            "themes_scored": int(row["themes_scored"]),
            "themes_missing": int(row["themes_missing"])
        })

    print("\n=== SILLAGE FUZZY RESULTS ===")
    print("Personality answers:", len(personality))
    print("Trip answers:", len(trip))
    print("Destinations evaluated:", len(ranking))
    print("Eligible recommendations:", len(eligible))
    print(
        top_three[
            ["City", "suitability_score", "status"]
        ].to_string(index=False)
    )

    return {
        "status": "completed",
        "personality_count": len(personality),
        "trip_count": len(trip),
        "personality_complete": personality_complete,
        "trip_complete": trip_complete,
        "destinations_evaluated": len(ranking),
        "eligible_destinations": len(eligible),
        "recommendations": recommendations
    }

