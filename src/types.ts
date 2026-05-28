export interface SearchResultItem {
  url: string;
  title: string;
  text: string;
  score: number;
}

export interface SearchResponse {
  query: string;
  items: SearchResultItem[];
}

export interface AnswerSource {
  url: string;
  title: string;
  excerpt: string;
}

export interface AnswerResponse {
  question: string;
  answer: string;
  sources: AnswerSource[];
}
