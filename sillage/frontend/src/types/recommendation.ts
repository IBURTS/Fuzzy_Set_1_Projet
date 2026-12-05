
export type QuestionnaireAnswer =
  | number
  | string
  | string[]
  | {
      preferred: number;
      maximum: number;
      currency: string;
    };

export type QuestionnaireAnswers = Record<
  string,
  QuestionnaireAnswer
>;

export interface RecommendationRequest {
  personality: QuestionnaireAnswers;

  trip: QuestionnaireAnswers;

  profile_details: {
    residence: string | null;
  };

  trip_details: {
    number_of_travellers: number;
    traveller_ages: number[];
    duration_days: number;
    flexible_duration: boolean;
    start_date: string | null;
    end_date: string | null;
    flexible_dates: boolean;
  };
}
