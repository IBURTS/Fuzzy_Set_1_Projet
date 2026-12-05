// Questions and answer formats
export type PersonalityQuestion = {
  id: string
  title: string
  type: 'scale_7' | 'slider_100' | 'single_choice'
  options?: string[]
}

export const personalityQuestions: PersonalityQuestion[] = [
  {"id": "t1", "title": "How different would you like your destination to feel from your everyday surroundings?", "type": "scale_7"},
  {"id": "t2", "title": "How much do you enjoy exploring new cuisines and trying unfamiliar dishes while traveling?", "type": "slider_100"},
  {"id": "t3", "title": "When traveling, which type of experience do you generally prefer: experiences reflecting everyday local life, experiences designed mainly for tourists, or a combination of both?", "type": "single_choice", "options": ["Local life", "Tourist experiences", "Combination"]},
  {"id": "t4", "title": "How much of your vacation time do you generally like to dedicate to resting and relaxing?", "type": "slider_100"},
  {"id": "t5", "title": "How crowded would you like your travel destinations to be?", "type": "scale_7"},
  {"id": "t7", "title": "How comfortable are you traveling to destinations with limited infrastructure and basic public services?", "type": "scale_7"},
  {"id": "t8", "title": "How comfortable are you traveling to places where you may need to take additional precautions regarding drinking water and hygiene?", "type": "scale_7"},
  {"id": "t9", "title": "How comfortable are you traveling to places where you do not speak the local language?", "type": "scale_7"},
  {"id": "t10", "title": "How important is it for you to travel in an environmentally friendly way?", "type": "scale_7"},
  {"id": "t11", "title": "How interested are you in immersing yourself in local cultures when traveling?", "type": "scale_7"},
  {"id": "t12", "title": "How much do you enjoy trying activities or visiting places that are different from typical tourist attractions?", "type": "slider_100"},
  {"id": "t13", "title": "How important are natural landscapes when choosing your travel destinations?", "type": "slider_100"},
  {"id": "t14", "title": "What pace do you generally prefer when traveling?", "type": "scale_7"},
  {"id": "t15", "title": "How do you generally prefer to organize your vacations throughout the year?", "type": "single_choice", "options": ["One long vacation", "Several short trips", "A combination of both", "No preference"]},
  {"id": "t16", "title": "How much do you enjoy getting to know local people and building connections with the places you visit?", "type": "slider_100"},
  {"id": "t17", "title": "When traveling, do you prefer following a detailed itinerary or deciding what to do as you go?", "type": "scale_7"},
  {"id": "t18", "title": "How strongly does the price of a trip influence your travel decisions?", "type": "scale_7"},
  {"id": "t19", "title": "How important is feeling personally safe when choosing a travel destination?", "type": "scale_7"},
  {"id": "t20", "title": "How important is having access to reliable healthcare services when traveling?", "type": "scale_7"},
  {"id": "t21", "title": "What level of accommodation comfort do you generally prefer when traveling?", "type": "scale_7"},
  {"id": "t22", "title": "What type of climate do you generally prefer when traveling?", "type": "single_choice", "options": ["Cold", "Cool", "Mild", "Warm", "Hot", "No preference"]},
  {"id": "t23", "title": "How comfortable are you traveling to destinations where getting around requires more time and effort?", "type": "scale_7"},
  {"id": "t24", "title": "How physically active do you generally like your vacations to be?", "type": "scale_7"},
  {"id": "t25", "title": "How interested are you in attending local events when traveling, such as festivals, markets, concerts or cultural celebrations?", "type": "slider_100"},
  {"id": "t26", "title": "To what extent do you seek travel experiences that help you learn something new, gain perspective or grow personally?", "type": "scale_7"},
  {"id": "t27", "title": "What kind of travel experience do you generally enjoy most?", "type": "single_choice", "options": ["Traveling alone", "Quality time with close people", "Group experiences", "Meeting new people", "No preference"]},
  {"id": "t28", "title": "How important is it for you to have the flexibility to change or cancel your travel plans?", "type": "scale_7"},
  {"id": "t29", "title": "How much do you prefer using digital services rather than interacting in person when traveling?", "type": "scale_7"},
]

export const personalityQuestionCount = personalityQuestions.length
