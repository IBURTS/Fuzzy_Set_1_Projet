export type TripQuestionType = 'scale_7' | 'slider_100' | 'single_choice' | 'multiple_choice' | 'budget'

export interface TripQuestion {
  id: string
  title: string
  type: TripQuestionType
  options?: string[]
}

// Matches TRIP_QUESTIONS and question_types in ASillage_fuzzy_model_evaluation_updated.ipynb.
export const tripQuestions: TripQuestion[] = [
  { id: 't1', type: 'scale_7', title: 'How different from your everyday environment would you like this trip to feel?' },
  { id: 't2', type: 'slider_100', title: 'Are you interested in trying the local gastronomy?' },
  { id: 't3', type: 'multiple_choice', title: 'What kind of experience are you looking for?', options: [
    'Relaxation & Wellness', 'Culture & History', 'Nature & Landscapes', 'Adventure & Sports',
    'Beach & Sea', 'Food & Gastronomy', 'Authentic & Local Experiences', 'City Exploration',
    'Unique Experiences', 'Social & Entertainment', 'No specific preference / Surprise me'
  ] },
  { id: 't4', type: 'slider_100', title: 'How much of your vacation would you like to dedicate to relaxation?' },
  { id: 't5', type: 'scale_7', title: 'How crowded would you like this travel destination to be?' },
  { id: 't6', type: 'scale_7', title: 'How important is visiting famous landmarks and sites during this trip?' },
  { id: 't7', type: 'scale_7', title: 'What kind of infrastructure are you looking for in this trip?' },
  { id: 't10', type: 'slider_100', title: 'Are you interested in our eco-friendly options? (Closer locations accessible by trains and other public transports that allow a lower environmental impact.)' },
  { id: 't11', type: 'scale_7', title: 'During this trip, do you want to discover the local culture and traditions?' },
  { id: 't12', type: 'slider_100', title: 'How important is discovering unusual or unique experiences during this trip?' },
  { id: 't13', type: 'multiple_choice', title: 'Which types of landscapes would you most like to experience?', options: [
    'Mountains', 'Beaches', 'Forests', 'Lakes', 'Countryside', 'Desert', 'Other'
  ] },
  { id: 't14', type: 'scale_7', title: 'What pace would you prefer for this trip?' },
  { id: 't18', type: 'budget', title: 'What is your ideal budget for this trip, and what is the maximum amount you cannot exceed?' },
  { id: 't21', type: 'scale_7', title: 'What level of accommodation comfort would you prefer?' },
  { id: 't22', type: 'single_choice', title: 'What type of climate do you generally prefer when traveling?', options: [
    'Cold', 'Cool', 'Mild', 'Warm', 'Hot', 'No preference'
  ] },
  { id: 't23', type: 'multiple_choice', title: 'Which modes of transportation would you prefer to use during your trip?', options: [
    'Walking', 'Public transport', 'Car', 'Bicycle', 'Other'
  ] },
  { id: 't24', type: 'scale_7', title: 'What level of physical activity would you prefer during this trip?' },
  { id: 't25', type: 'multiple_choice', title: 'What kind of events are you looking for?', options: [
    'None', 'Concerts', 'Flea market', 'Street food', 'Festivals', 'Other'
  ] },
  { id: 't26', type: 'scale_7', title: 'To what extent should this trip bring you something new about yourself or help you gain perspective?' },
  { id: 't27', type: 'multiple_choice', title: 'What kind of shared experiences would you like to prioritize during this trip?', options: [
    'Quality time', 'Group activities', 'Meeting new people', 'Family-friendly experiences', 'No preference'
  ] },
  { id: 't28', type: 'scale_7', title: 'During this trip how flexible do you want your organization to be?' },
]
