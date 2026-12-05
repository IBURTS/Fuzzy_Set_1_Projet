import json
from pathlib import Path
import numpy as np
from fuzzy_model import rank_destinations_for_user, cities, rule_list

fixture_path = Path(__file__).resolve().parent / "sillage_test_adventure.json"
with fixture_path.open(encoding="utf-8") as f:
    request = json.load(f)

ranking, diagnostics = rank_destinations_for_user(
    request["personality"], request["trip"], request["trip_details"]
)
print("Destinations:", len(cities))
print("Rules:", len(rule_list))
print(ranking[["City", "suitability_score", "themes_scored", "status"]].head(3).to_string(index=False))

assert len(cities) == 50
assert len(rule_list) == 27
assert len(ranking) == 50
assert len(diagnostics) == 50 * 29
assert ranking["City"].head(3).tolist() == ["Munich", "Edinburgh", "Lucerne"]
expected = np.array([59.225070, 57.106010, 56.962902])
assert np.allclose(ranking["suitability_score"].head(3).to_numpy(), expected, atol=1e-4)
print("\nTEST PASSED: engine agrees with the validated Adventure Lover output")
