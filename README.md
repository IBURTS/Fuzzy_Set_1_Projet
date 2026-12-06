# Sillage — Fuzzy Travel Recommendation System

Sillage is a travel destination recommendation system that combines general traveler preferences with trip-specific expectations using fuzzy logic.

The recommendation model uses 29 travel-related themes, organized into three dimensions: Experiences, Comfort, and Practical Considerations. A Mamdani fuzzy inference system evaluates and ranks destinations according to their compatibility with the traveler.

## Project Structure

- `Sillage_fuzzy_model.ipynb` — Jupyter notebook containing the recommendation model and its technical evaluation.
- `cities.csv` — Dataset of 50 European destinations used by the notebook.
- `sillage/backend/` — Python recommendation engine and API.
- `sillage/frontend/` — Interactive application interface.
- `requirements.txt` — Python dependencies.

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

The application is organized into a Python backend and a frontend.

The backend uses `sillage/backend/fuzzy_model.py` to calculate recommendations from questionnaire responses.

## Evaluation

The model is evaluated using seven synthetic traveler scenarios, automated consistency checks, budget constraint tests, and sensitivity analysis.

The destination dataset contains heuristic estimates developed for coursework testing. Recommendations should not be interpreted as independently verified travel advice.

## Academic Context

Developed as part of the *Fuzzy Sets and Systems I* course, Autumn 2026.
