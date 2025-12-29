
export interface Prompt {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  isFavorite?: boolean;
}

export interface Category {
  id: string;
  name: string;
}
