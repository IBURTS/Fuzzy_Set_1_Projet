# Sillage — Fuzzy Travel Recommendation System

Sillage is a travel destination recommendation system that combines general traveler preferences with trip-specific expectations using fuzzy logic.

The recommendation model uses 29 travel-related themes, organized into three dimensions: Experiences, Comfort, and Practical Considerations. A Mamdani fuzzy inference system evaluates and ranks destinations according to their compatibility with the traveler.


## Project Structure

```text
Fuzzy_Set_1_Projet/
├── sillage/
│   ├── backend/
│   │   ├── main.py                  - FastAPI application and HTTP endpoints
│   │   ├── fuzzy_model.py           - Python fuzzy recommendation engine
│   │   ├── cities.csv               - Destination dataset used by the application
│   │   └── ...                      - Supporting and test files
│   └── frontend/
│       ├── src/
│       │   ├── App.tsx              - Main React interface
│       │   ├── TripQuestionnaire.tsx
│       │   ├── data/                - Questionnaires and badge classification
│       │   └── types/               - TypeScript types
│       ├── package.json
│       └── ...                      - Vite and TypeScript configuration
├── Sillage_fuzzy_model.ipynb        - Fuzzy model and experimental evaluation
├── cities.csv                       - Destination dataset used by the notebook
├── Fuzzy_report.pdf                 - Project report
├── requirements.txt                 - Python dependencies
└── README.md
```



## Recommendation Model

The system combines two questionnaires:

- **Personality Test:** 28 thematic questions describing general travel preferences.
- **Trip Questionnaire:** 21 thematic questions and practical trip details.

The model calculates destination compatibility scores, aggregates them into three fuzzy inputs, and generates suitability scores using 27 Mamdani IF–THEN rules.

Maximum budget constraints are applied when ranking destinations.

## Running the Notebook

1. Install the Python dependencies:

   ```bash
   pip install -r requirements.txt
   ```

2. Open `Sillage_fuzzy_model.ipynb` in Jupyter Notebook or Google Colab.
3. Make sure `cities.csv` is available in the same directory, or upload it when prompted.
4. Run the notebook cells in order.


## Application

Sillage includes an interactive web application that connects the questionnaires to the fuzzy recommendation model.

### Architecture

The application follows a client-server architecture:

- **Frontend (React, TypeScript, Vite):** Provides the user interface, the Personality Test, the Trip Questionnaire, and the recommendation results.
- **Backend (Python, FastAPI):** Receives and validates questionnaire responses, executes the fuzzy recommendation engine, and returns the three highest-ranked eligible destinations.

The backend uses `sillage/backend/fuzzy_model.py`, which contains the recommendation engine extracted from the Jupyter notebook.

The application also assigns one of four traveler badges based on similarity to the synthetic personality profiles: Adventure Lover, Relaxation Lover, Food Explorer, and Balanced Traveler.

### Running the Application

The backend and frontend must be started separately.

**1. Start the backend**

Open a terminal in the repository's root directory:

```powershell
cd sillage/backend

python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r ../../requirements.txt

python -m uvicorn main:app --reload
```

The backend runs at `http://127.0.0.1:8000`.

API documentation is available at `http://127.0.0.1:8000/docs`.

**2. Start the frontend**

Open a second terminal in the repository's root directory:

```powershell
cd sillage/frontend

npm install
npm run dev
```

Open the local URL displayed by Vite (configured as `http://localhost:8443`).

Both terminals must remain running while using the application.

### Application Workflow
To obtain destination recommendations, users must follow these steps:

1. The user completes the 28-question Personality Test and receives a traveler badge.
2. The user creates a trip, provides practical travel details, and completes the 21-question Trip Questionnaire.
3. The frontend sends the questionnaire responses to the FastAPI backend through an HTTP POST request.
4. The backend evaluates the destination dataset, calculates fuzzy suitability scores, and applies budget constraints.
5. The frontend displays the three highest-ranked eligible destinations with their scores and diagnostic information.

Important: The Personality Test must be completed before requesting recommendations for a new trip. Otherwise, the backend cannot process the request because the required personality responses are missing.

### Current Limitations

The application currently runs locally and requires both the frontend and backend servers.

Some interface elements remain demonstrative, and the dataset contains synthetic estimates rather than verified travel information. The application is intended to demonstrate the integration and behavior of the fuzzy recommendation system, not to provide validated real-world travel recommendations.

## Evaluation

The model is evaluated using seven synthetic traveler scenarios, automated consistency checks, budget constraint tests, and sensitivity analysis.

The destination dataset contains heuristic estimates developed for coursework testing. Recommendations should not be interpreted as independently verified travel advice.

## Academic Context

Developed as part of the *Fuzzy Sets and Systems I* course, Autumn 2026.
