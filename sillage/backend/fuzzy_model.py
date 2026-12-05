"""Sillage Mamdani recommendation engine extracted from the notebook

This module keeps the original theme compatibility, scoring, and 27-rule
Mamdani system unchanged. Just it does not load the seven synthetic scenarios or
produce notebook charts. Also the home residence is carried separately by the API,
it is not currently used in the notebook's suitability calculation
"""
from pathlib import Path
import ast
import json
import itertools
import numpy as np
import pandas as pd
import skfuzzy as fuzz
from skfuzzy import control as ctrl

DATA_PATH = Path(__file__).resolve().parent / "cities.csv"
def load_cities(csv_path=DATA_PATH):
    cities = pd.read_csv(csv_path)
    required = {"destination_id", "city", "country", "daily_cost_eur_estimate"}
    missing = required - set(cities.columns)
    if missing:
        raise ValueError(f"Dataset is missing required columns: {sorted(missing)}")
    if len(cities) != 50:
        raise ValueError(f"Expected 50 destinations, got {len(cities)}")
    if not cities["destination_id"].is_unique or not cities["city"].is_unique:
        raise ValueError("Destination IDs and city names must be unique")
    return cities.rename(columns={"city": "City"})

cities = load_cities()


theme_names = {'t1': 'Change of Scenery',
               't2': 'Food / Gastronomy',
               't3': 'Authenticity / Trip Experience Type',
               't4': 'Relaxation',
               't5': 'Avoiding Crowds',
               't6': 'Must-See Landmarks',
               't7': 'Infrastructure',
               't8': 'Drinking Water / Hygiene',
               't9': 'Communication',
               't10': 'Eco-Friendly Options',
               't11': 'Respect for Local Culture and Traditions',
               't12': 'Unique Attractions / Experiences',
               't13': 'Beautiful Landscapes',
               't14': 'Travel Pace',
               't15': 'One Long Vacation vs. Several Short Trips',
               't16': 'Connection with Destination and Locals',
               't17': 'Flexibility',
               't18': 'Budget and Pricing',
               't19': 'Personal Safety',
               't20': 'Health / Healthcare',
               't21': 'Comfort and Accommodation',
               't22': 'Climate and Weather',
               't23': 'Transportation and Accessibility',
               't24': 'Adventure and Sports',
               't25': 'Local Events',
               't26': 'Meaning and Personal Growth',
               't27': 'Relationships and Shared Experiences',
               't28': 'Booking Flexibility',
               't29': 'Contactless Digital Services'}


question_types = {'t1': {'P': 'scale_7', 'T': 'scale_7'},
                  't2': {'P': 'slider_100', 'T': 'slider_100'},
                  't3': {'P': 'single_choice', 'T': 'multiple_choice'},
                  't4': {'P': 'slider_100', 'T': 'slider_100'},
                  't5': {'P': 'scale_7', 'T': 'scale_7'},
                  't6': {'P': None, 'T': 'scale_7'},
                  't7': {'P': 'scale_7', 'T': 'scale_7'},
                  't8': {'P': 'scale_7', 'T': None},
                  't9': {'P': 'scale_7', 'T': None},
                  't10': {'P': 'scale_7', 'T': 'slider_100'},
                  't11': {'P': 'scale_7', 'T': 'scale_7'},
                  't12': {'P': 'slider_100', 'T': 'slider_100'},
                  't13': {'P': 'slider_100', 'T': 'multiple_choice'},
                  't14': {'P': 'scale_7', 'T': 'scale_7'},
                  't15': {'P': 'single_choice', 'T': None},
                  't16': {'P': 'slider_100', 'T': None},
                  't17': {'P': 'scale_7', 'T': None},
                  't18': {'P': 'scale_7', 'T': 'budget'},
                  't19': {'P': 'scale_7', 'T': None},
                  't20': {'P': 'scale_7', 'T': None},
                  't21': {'P': 'scale_7', 'T': 'scale_7'},
                  't22': {'P': 'single_choice', 'T': 'single_choice'},
                  't23': {'P': 'scale_7', 'T': 'multiple_choice'},
                  't24': {'P': 'scale_7', 'T': 'scale_7'},
                  't25': {'P': 'slider_100', 'T': 'multiple_choice'},
                  't26': {'P': 'scale_7', 'T': 'scale_7'},
                  't27': {'P': 'single_choice', 'T': 'multiple_choice'},
                  't28': {'P': 'scale_7', 'T': 'scale_7'},
                  't29': {'P': 'scale_7', 'T': None}}


selected_themes = list(range(1, 30))
selected_columns = [f"t{i}" for i in selected_themes]


EUR_TO_CHF = 0.92
EXCHANGE_RATE_DATE = "2026-12-01"
SUPPORTED_CURRENCIES = {"EUR", "CHF"}


THEME_CANDIDATES = {'t1': ['scenery_change_potential', 'destination_distinctiveness'],
                    't2': ['gastronomy'],
                    't3': ['authenticity'],
                    't4': ['relaxation_opportunities'],
                    't5': ['crowd_level_estimate'],
                    't6': ['must_see_landmarks'],
                    't7': ['infrastructure_quality', 'limited_infrastructure_conditions'],
                    't8': ['water_hygiene_conditions', 'water_hygiene_precaution_need'],
                    't9': ['communication_accessibility'],
                    't10': ['eco_friendliness', 'low_carbon_accessibility', 'rail_accessibility'],
                    't11': ['respect_local_culture_opportunities'],
                    't12': ['unique_experiences'],
                    't13': ['landscape_categories', 'landscape_quality'],
                    't14': ['travel_pace_variety'],
                    't15': ['long_vacation_suitability', 'short_trip_suitability'],
                    't16': ['local_connection_opportunities'],
                    't17': ['flexibility_opportunities'],
                    't18': ['daily_cost_eur_estimate', 'price_level_score'],
                    't19': ['safety'],
                    't20': ['healthcare_accessibility'],
                    't21': ['accommodation_comfort_range'],
                    't22': ['climate_category'],
                    't23': ['transport_accessibility', 'transport_mode_walking', 'transport_mode_public_transport', 'transport_mode_car', 'transport_mode_bicycle'],
                    't24': ['adventure_sports_opportunities'],
                    't25': ['local_events', 'event_opportunity_concerts', 'event_opportunity_flea_markets', 'event_opportunity_street_food', 'event_opportunity_festivals'],
                    't26': ['personal_growth_opportunities'],
                    't27': ['shared_quality_time', 'shared_group_activities', 'shared_meeting_people', 'shared_family_friendly'],
                    't28': ['booking_flexibility_availability'],
                    't29': ['contactless_digital_services']}



THEME_TO_ATTRIBUTE = {
    't1': None,   # modulates the weight of t12 only (group decision)
    't2': 'gastronomy',
    't3': None,   # P3 categories + T3 multiple choice (special rule)
    't4': 'relaxation_opportunities',
    't5': 'crowd_level_estimate',
    't6': 'must_see_landmarks',
    't7': 'infrastructure_quality',
    't8': 'water_hygiene_conditions',
    't9': 'communication_accessibility',
    't10': 'eco_friendliness',
    't11': 'respect_local_culture_opportunities',
    't12': 'unique_experiences',
    't13': 'landscape_quality',          # fallback; categories use landscape_* flags
    't14': 'travel_pace_variety',
    't15': None,  # long_vacation_suitability / short_trip_suitability, chosen by duration
    't16': 'local_connection_opportunities',
    't17': 'flexibility_opportunities',
    't18': None,  # budget rule (daily_cost_eur_estimate)
    't19': 'safety',
    't20': 'healthcare_accessibility',
    't21': 'accommodation_comfort_range',
    't22': None,  # climate_* flags
    't23': 'transport_accessibility',
    't24': 'adventure_sports_opportunities',
    't25': 'local_events',
    't26': 'personal_growth_opportunities',
    't27': None,  # shared_* columns
    't28': 'booking_flexibility_availability',
    't29': 'contactless_digital_services',
}
assert set(THEME_TO_ATTRIBUTE) == set(selected_columns)
assert all(c in cities.columns for c in THEME_TO_ATTRIBUTE.values() if c)

TRANSPORT_MODE_COLUMNS = {
    'walking': 'transport_mode_walking',
    'public transport': 'transport_mode_public_transport',
    'car': 'transport_mode_car',
    'bicycle': 'transport_mode_bicycle',
    'other': 'transport_mode_other',
}
EVENT_COLUMNS = {
    'concerts': 'event_opportunity_concerts',
    'flea market': 'event_opportunity_flea_markets',
    'street food': 'event_opportunity_street_food',
    'festivals': 'event_opportunity_festivals',
    'other': 'event_opportunity_other',
}

THEME_NAMES = theme_names
N_THEMES = len(selected_columns)

THEME_GROUPS = {
    'experiences': ['t1','t2','t3','t6','t11','t12','t13','t16','t24','t25','t26','t27'],
    'comfort':     ['t4','t5','t8','t14','t19','t20','t21','t22'],
    'practical':   ['t7','t9','t10','t15','t17','t18','t23','t28','t29'],
}
THEME_KIND = {
    't1':'level', 't2':'interest_benefit', 't3':'category', 't4':'level',
    't5':'level', 't6':'importance_benefit', 't7':'tolerance', 't8':'tolerance',
    't9':'tolerance', 't10':'importance_benefit', 't11':'importance_benefit',
    't12':'interest_importance', 't13':'importance_plus_categories', 't14':'level',
    't15':'duration', 't16':'interest_benefit', 't17':'level', 't18':'budget',
    't19':'importance_benefit', 't20':'importance_benefit', 't21':'level',
    't22':'category', 't23':'tolerance_plus_categories', 't24':'level',
    't25':'interest_plus_categories', 't26':'importance_benefit', 't27':'category',
    't28':'importance_benefit', 't29':'importance_benefit',
}
assert set(THEME_NAMES) == set(question_types) == set(selected_columns)
assert set(THEME_KIND) == set(THEME_NAMES)
assert set(t for group in THEME_GROUPS.values() for t in group) == set(THEME_NAMES)
assert sum(map(len, THEME_GROUPS.values())) == N_THEMES

P_WEIGHT, T_WEIGHT = 0.30, 0.70
WEIGHT_FLOOR = 0.15
LEVEL_WIDTH = 0.65
COVERAGE_REQUIRED = N_THEMES
LONG_TRIP_DAYS = 7



def normalized_answer(value, answer_type):
    if value is None or answer_type not in ('slider_100','scale_7','scale_5'):
        return np.nan
    bounds = {'slider_100':(0.,100.), 'scale_7':(1.,7.), 'scale_5':(1.,5.)}
    try:
        x = float(value)
    except (ValueError, TypeError):
        return np.nan
    lo, hi = bounds[answer_type]
    if not np.isfinite(x) or not lo <= x <= hi:
        raise ValueError(f'Unexpected value {value!r} for {answer_type}')
    return (x-lo)/(hi-lo)

def city_value(row, column):
    x = pd.to_numeric(row.get(column, np.nan), errors='coerce') if column else np.nan
    return float(x) if pd.notna(x) and np.isfinite(x) else np.nan

def city_quality(row, theme):
    x = city_value(row, THEME_TO_ATTRIBUTE.get(theme))
    return x if pd.notna(x) and 0 <= x <= 1 else np.nan

def norm_label(value):
    return str(value).strip().replace('–', '-').casefold()

def categories(value):
    if value is None or (isinstance(value,float) and np.isnan(value)):
        return set()
    if isinstance(value,(list,tuple,set)):
        return {norm_label(v) for v in value if norm_label(v)}
    if not isinstance(value,str):
        return set()
    value=value.strip()
    if not value:
        return set()
    if value.startswith('['):
        for parse in (json.loads,ast.literal_eval):
            try:
                parsed=parse(value)
                if isinstance(parsed,(list,tuple,set)):
                    return categories(parsed)
            except (ValueError,TypeError,SyntaxError,json.JSONDecodeError):
                pass
    sep='|' if '|' in value else ';' if ';' in value else None
    return {norm_label(v) for v in (value.split(sep) if sep else [value]) if norm_label(v)}


def city_categories(row, theme):
    """Return destination category labels only where matching CSV fields exist."""
    prefixes = {
        't13': ('landscape_', ['mountains','beaches','forests','lakes','countryside','desert','other']),
        't22': ('climate_', ['cold','cool','mild','warm','hot']),    }
    if theme not in prefixes:
        return set()
    prefix, options = prefixes[theme]
    return {
        label for label in options
        if pd.to_numeric(row.get(prefix + label, np.nan), errors='coerce') == 1
    }


def categorical_compatibility(preference, offered):
    requested, available = categories(preference), categories(offered)
    if not requested or requested == {'no preference'}:
        return np.nan
    if not available:
        return np.nan
    return len(requested & available) / len(requested)


def weighted_available(pairs):
    valid = [(float(v),float(w)) for v,w in pairs
             if pd.notna(v) and np.isfinite(v) and w > 0]
    return float(sum(v*w for v,w in valid)/sum(w for _,w in valid)) if valid else np.nan


def level_compatibility(desired, offered):
    if pd.isna(desired) or pd.isna(offered):
        return np.nan
    return float(np.clip(1.0-abs(desired-offered)/LEVEL_WIDTH,0,1))


def tolerance_compatibility(tolerance, provision):
    if pd.isna(tolerance) or pd.isna(provision):
        return np.nan
    return float(np.clip(1.0-(1.0-provision)*(1.0-tolerance),0,1))


def importance_weight(value, answer_type):
    v=normalized_answer(value,answer_type)
    return float(WEIGHT_FLOOR+(1-WEIGHT_FLOOR)*v) if pd.notna(v) else 1.0


def combination_weight(p,ptype,t,ttype):
    pairs=[]
    if ptype is not None:
        pairs.append((importance_weight(p,ptype),P_WEIGHT))
    if ttype is not None:
        pairs.append((importance_weight(t,ttype),T_WEIGHT))
    return weighted_available(pairs) if pairs else 1.0

def estimated_trip_cost(row, trip_details, currency='CHF'):
    daily = city_value(row, 'daily_cost_eur_estimate')
    currency = str(currency or 'CHF').upper()
    if pd.isna(daily) or currency not in SUPPORTED_CURRENCIES:
        return np.nan
    rate = EUR_TO_CHF if currency == 'CHF' else 1.0
    return float(daily * int(trip_details['duration_days'])
                 * int(trip_details['number_of_travellers']) * rate)

def estimated_trip_cost_chf(row, trip_details):
    return estimated_trip_cost(row, trip_details, 'CHF')


def budget_compatibility(budget,row,trip_details):
    if not isinstance(budget,dict):
        return np.nan,'unknown'
    cost = estimated_trip_cost(row, trip_details, budget.get('currency', 'CHF'))
    try:
        maximum,preferred=float(budget['maximum']),float(budget['preferred'])
    except (ValueError,KeyError,TypeError):
        return np.nan,'unknown'
    if not np.isfinite(cost) or not np.isfinite(maximum) or not np.isfinite(preferred) or maximum <= 0:
        return np.nan,'unknown'
    if cost > maximum:
        return 0.0,'excluded'
    if cost <= preferred or preferred >= maximum:
        return 1.0,'eligible'
    return float(np.clip((maximum-cost)/(maximum-preferred),0,1)),'eligible'


def _profile_pace(personality):
    """Personality Travel Pace: question A only (1-7 scale)."""
    return normalized_answer(personality.get('t14'), 'scale_7')


def _authenticity_kind(answer):
    a = norm_label(answer) if answer is not None else ''
    if 'combination' in a or 'both' in a: return 'both'
    if 'tourist' in a: return 'tourist'
    if 'local' in a: return 'local'
    return None

def _p3_match(answer, city):
    kind = _authenticity_kind(answer)
    local, tourist = city_value(city, 'authenticity'), city_value(city, 'must_see_landmarks')
    if kind == 'local': return local
    if kind == 'tourist': return tourist
    if kind == 'both':
        vals = [v for v in (local, tourist) if pd.notna(v)]
        return float(np.mean(vals)) if vals else np.nan
    return np.nan

T3_OPTION_COLUMNS = {
    'culture & history': 'respect_local_culture_opportunities',
    'nature & landscapes': 'landscape_quality',
    'adventure & sports': 'adventure_sports_opportunities',
    'unique experiences': 'unique_experiences',
    'relaxation & wellness': 'relaxation_opportunities',
    'beach & sea': 'landscape_beaches',
    'food & gastronomy': 'gastronomy',
    'authentic & local experiences': 'authenticity',
}

def _t3_match(answer, city):
    selected = categories(answer)
    vals = [city_value(city, T3_OPTION_COLUMNS[o]) for o in selected if o in T3_OPTION_COLUMNS]
    vals = [v for v in vals if pd.notna(v)]
    return float(np.mean(vals)) if vals else np.nan


def _shared_experience_match(preference,city):
    if not preference or categories(preference)=={'no preference'}:
        return np.nan
    column_map={
        'quality time':'shared_quality_time',
        'group activities':'shared_group_activities',
        'meeting new people':'shared_meeting_people',
        'family-friendly experiences':'shared_family_friendly',
        'family friendly experiences':'shared_family_friendly',
        'spending quality time with close people': 'shared_quality_time',
        'sharing experiences with a group': 'shared_group_activities',
    }
    selected=categories(preference)
    values=[]
    for label in selected:
        col=column_map.get(label)
        if col and pd.notna(pd.to_numeric(city.get(col,np.nan),errors='coerce')):
            values.append(float(city[col]))
    return float(np.mean(values)) if values else np.nan

# T23
def _transport_mode_match(preference, city):
    selected = categories(preference)
    if not selected or selected == {'no preference'}:
        return np.nan, 'not_specified'
    vals = [city_value(city, TRANSPORT_MODE_COLUMNS[m]) for m in selected if m in TRANSPORT_MODE_COLUMNS]
    vals = [v for v in vals if pd.notna(v)]
    return (float(np.mean(vals)) if vals else np.nan), 'mode_scores'

# T25
def _event_match(preference, city):
    selected = categories(preference)
    if not selected or selected <= {'none', 'no preference'}:
        return np.nan
    vals = [city_value(city, EVENT_COLUMNS[e]) for e in selected if e in EVENT_COLUMNS]
    vals = [v for v in vals if pd.notna(v)]
    return float(np.mean(vals)) if vals else np.nan


def theme_compatibility(theme,personality,trip,city,trip_details):
    """Map each of the implemented themes to destination evidence."""
    kind=THEME_KIND[theme]
    p,t=personality.get(theme),trip.get(theme)
    ptype,ttype=question_types[theme]['P'],question_types[theme]['T']
    supply=city_quality(city,theme)
    pn,tn=normalized_answer(p,ptype),normalized_answer(t,ttype)

    if theme=='t1':
        # The answer is retained and used to raise/lower the novelty criterion's
        # importance (see t12 below). A direct score needs the traveler's home context.
        return np.nan,1.0,'novelty_weight_only_no_home_environment'

    if kind=='budget':
        score,state=budget_compatibility(t,city,trip_details)
        return score,importance_weight(p,ptype),'budget:'+state

    if theme == 't3':
        score = weighted_available([(_p3_match(p, city), P_WEIGHT), (_t3_match(t, city), T_WEIGHT)])
        return score, 1.0, ('authenticity_and_experience_types' if pd.notna(score) else 'missing_t3')
    
    if theme == 't7':
        t_tol = 1 - tn if pd.notna(tn) else np.nan
        tol = weighted_available([(pn, P_WEIGHT), (t_tol, T_WEIGHT)])
        return tolerance_compatibility(tol, supply), 1.0, 'tolerance_profile_and_trip'

    if theme=='t13':
        match=categorical_compatibility(t,city_categories(city,theme))
        if pd.notna(match):
            return match,importance_weight(p,ptype),'landscape_categories_weighted_by_profile_importance'
        # Fallback is explicitly partial: only generic landscape quality is known.
        return supply,importance_weight(p,ptype),('partial_landscape_quality_only' if pd.notna(supply) else 'missing_landscape_data')

    if theme=='t14':
        profile_pace=_profile_pace(personality)
        trip_pace=tn
        target=weighted_available([(profile_pace,P_WEIGHT),(trip_pace,T_WEIGHT)])
        relaxed = city_value(city, 'relaxation_opportunities')
        active  = city_value(city, 'adventure_sports_opportunities')
        variety = city_value(city, 'travel_pace_variety')
        if pd.notna(target) and pd.notna(relaxed) and pd.notna(active):
            if pd.notna(relaxed) and pd.notna(active):
                pace_support=(1-target)*float(relaxed)+target*float(active)
                score=0.85*pace_support+0.15*(float(variety) if pd.notna(variety) else pace_support)
                return float(np.clip(score,0,1)),1.0,'profile_and_trip_pace'
        return supply,1.0,('partial_pace_variety_only' if pd.notna(supply) else 'missing_pace_data')

    if theme == 't15':
        days = int(trip_details['duration_days'])
        col = 'long_vacation_suitability' if days >= LONG_TRIP_DAYS else 'short_trip_suitability'
        return city_value(city, col), 1.0, f'duration_{days}d'

    if theme=='t22':
        pscore=categorical_compatibility(p,city_categories(city,theme))
        tscore=categorical_compatibility(t,city_categories(city,theme))
        score=weighted_available([(pscore,P_WEIGHT),(tscore,T_WEIGHT)])
        return score,1.0,('climate_category_match' if pd.notna(score) else 'no_climate_preference_or_missing')

    if theme=='t23':
        pscore=tolerance_compatibility(pn,supply)
        tscore, mode_status =_transport_mode_match(t,city)
        score=weighted_available([(pscore,P_WEIGHT),(tscore,T_WEIGHT)])
        status='transport_tolerance_and_modes'
        if pd.isna(tscore):
            status='partial_transport_modes_unavailable'
        return score,1.0,status if pd.notna(score) else 'missing_transport_data'

    if theme=='t24':
        target=weighted_available([(pn,P_WEIGHT),(tn,T_WEIGHT)])
        offered = city_value(city, 'adventure_sports_opportunities')
        return level_compatibility(target,offered),1.0,('profile_trip_activity_match' if pd.notna(offered) else 'missing_activity_data')

    if theme == 't25':
        if categories(t) and categories(t) <= {'none'}:
            return np.nan, 1.0, 'no_events_wanted'
        match = _event_match(t, city)
        if pd.notna(match):
            return match, importance_weight(p, ptype), 'event_types_weighted_by_profile_interest'
        return supply, importance_weight(p, ptype), 'generic_local_events'

    if theme == 't27':
        score = weighted_available([(_shared_experience_match(p, city), P_WEIGHT),
                                    (_shared_experience_match(t, city), T_WEIGHT)])
        return score, 1.0, ('shared_experience_category_proxy' if pd.notna(score) else 'no_shared_preference')

    if kind=='level':
        score=weighted_available([
            (level_compatibility(pn,supply),P_WEIGHT),
            (level_compatibility(tn,supply),T_WEIGHT)
        ])
        return score,1.0,('level' if pd.notna(score) else 'missing_level')

    if kind=='tolerance':
        return tolerance_compatibility(pn,supply),1.0,('tolerance' if pd.notna(supply) else 'missing_tolerance')

    if kind in ('interest_benefit','importance_benefit','interest_importance'):
        weight=combination_weight(p,ptype,t,ttype)
        if theme=='t12':
            # Change-of-scenery answer raises the relevance of novelty/unique experiences.
            scenery = weighted_available([
                (normalized_answer(personality.get('t1'), 'scale_7'), P_WEIGHT),
                (normalized_answer(trip.get('t1'), 'scale_7'), T_WEIGHT)])
            if pd.notna(scenery):
                weight *= 0.50 + 0.50*scenery
        return supply,weight,('importance_weighted_benefit' if pd.notna(supply) else 'missing_benefit')

    raise KeyError(theme)




compatibility_universe = np.arange(0,1.001,0.01)
suitability_universe = np.arange(0,100.01,0.5)
experiences = ctrl.Antecedent(compatibility_universe,'experiences')
comfort = ctrl.Antecedent(compatibility_universe,'comfort')
practical = ctrl.Antecedent(compatibility_universe,'practical')
suitability = ctrl.Consequent(suitability_universe,'suitability')
suitability.defuzzify_method='centroid'
for var in (experiences,comfort,practical):
    var['low'] = fuzz.trimf(var.universe,[0,0,0.5])
    var['medium'] = fuzz.trimf(var.universe,[0,0.5,1])
    var['high'] = fuzz.trimf(var.universe,[0.5,1,1])
suitability['low'] = fuzz.trimf(suitability.universe,[0,0,50])
suitability['medium'] = fuzz.trimf(suitability.universe,[0,50,100])
suitability['high'] = fuzz.trimf(suitability.universe,[50,100,100])



rule_all_high=ctrl.Rule(experiences['high'] & comfort['high'] & practical['high'],
                        suitability['high'],label='all_high')
rule_all_low=ctrl.Rule(experiences['low'] & comfort['low'] & practical['low'],
                       suitability['low'],label='all_low')

levels=('low','medium','high')
rule_list=[rule_all_high,rule_all_low]
rule_table=[]
for e,c,p in itertools.product(range(3),repeat=3):
    result=int(np.floor((e+c+p)/3+0.5))
    if p==0:
        result=min(result,1)
    rule_table.append({'experiences':levels[e], 'comfort':levels[c],
                       'practical':levels[p], 'suitability':levels[result]})
    if (e,c,p) in ((2,2,2),(0,0,0)):
        continue
    rule_list.append(ctrl.Rule(
        experiences[levels[e]] & comfort[levels[c]] & practical[levels[p]],
        suitability[levels[result]],
        label=f'exp_{levels[e]}_comfort_{levels[c]}_practical_{levels[p]}'))
assert len(rule_list)==27
sillage_ctrl=ctrl.ControlSystem(rule_list)


def grouped_scores(details):
    matches,coverage={},{}
    for group,themes in THEME_GROUPS.items():
        matches[group]=weighted_available([(details[t]['compatibility'],details[t]['weight'])
                                           for t in themes])
        coverage[group]=sum(pd.notna(details[t]['compatibility']) for t in themes)
    return matches,coverage




def rank_destinations_for_user(personality, trip, trip_details, data=None):
    """Rank destinations from actual questionnaire answers (not scenario names).

    Returns the same (ranking_dataframe, diagnostics_dataframe) shape as the
    original notebook's rank_destinations function.
    """
    expected_p = {t for t, q in question_types.items() if q["P"] is not None}
    expected_t = {t for t, q in question_types.items() if q["T"] is not None}
    if set(personality) != expected_p:
        raise ValueError(f"Personality keys mismatch: missing={sorted(expected_p - set(personality))}, "
                         f"unexpected={sorted(set(personality) - expected_p)}")
    if set(trip) != expected_t:
        raise ValueError(f"Trip keys mismatch: missing={sorted(expected_t - set(trip))}, "
                         f"unexpected={sorted(set(trip) - expected_t)}")

    data = cities if data is None else data
    ranking, diagnostics = [], []
    for _, city_series in data.iterrows():
        city = city_series.to_dict()
        details = {
            theme: dict(zip(("compatibility", "weight", "status"),
                            theme_compatibility(theme, personality, trip, city, trip_details)))
            for theme in selected_columns
        }
        group, coverage = grouped_scores(details)
        budget_status = details["t18"]["status"]
        complete = sum(pd.notna(x["compatibility"]) for x in details.values())
        partial = [t for t, x in details.items() if x["status"].startswith("partial_")]
        rec = {
            "Scenario": "Real User", "City": city["City"],
            "themes_scored": complete,
            "trip_days": trip_details["duration_days"],
            "travellers": trip_details["number_of_travellers"],
            "themes_missing": N_THEMES - complete,
            "themes_partial": ", ".join(partial),
            "budget_status": budget_status,
            "estimated_trip_cost_chf": estimated_trip_cost_chf(city, trip_details),
            **{g + "_match": v for g, v in group.items()},
            **{g + "_coverage": v for g, v in coverage.items()},
        }
        if budget_status == "budget:excluded":
            rec.update(suitability_score=np.nan, status="excluded_over_budget")
        elif any(pd.isna(v) for v in group.values()):
            rec.update(suitability_score=np.nan, status="insufficient_data")
        else:
            sim = ctrl.ControlSystemSimulation(sillage_ctrl)
            for g, v in group.items():
                sim.input[g] = float(v)
            sim.compute()
            rec["suitability_score"] = float(sim.output["suitability"])
            if budget_status == "budget:unknown":
                rec["status"] = "provisional_budget_unknown"
            elif complete < N_THEMES or partial:
                rec["status"] = "provisional_partial_data"
            else:
                rec["status"] = "complete_data_under_assumptions"
        ranking.append(rec)
        for t, x in details.items():
            diagnostics.append({
                "Scenario": "Real User", "City": city["City"],
                "Theme": t, "Name": THEME_NAMES[t], **x,
            })
    df = pd.DataFrame(ranking).sort_values(
        "suitability_score", ascending=False, na_position="last"
    )
    return df.reset_index(drop=True), pd.DataFrame(diagnostics)
