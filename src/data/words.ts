export interface Word {
  id: number;
  russian: string;
  turkish: string;
  pronunciation?: string;
}

export const words: Word[] = [
  { id: 1, russian: "Привет", turkish: "Merhaba", pronunciation: "Privet" },
  { id: 2, russian: "Спасибо", turkish: "Teşekkür ederim", pronunciation: "Spasibo" },
  { id: 3, russian: "Пожалуйста", turkish: "Lütfen / Rica ederim", pronunciation: "Pojaluista" },
  { id: 4, russian: "Да", turkish: "Evet", pronunciation: "Da" },
  { id: 5, russian: "Нет", turkish: "Hayır", pronunciation: "Net" },
  { id: 6, russian: "Хорошо", turkish: "İyi / Tamam", pronunciation: "Horoşo" },
  { id: 7, russian: "Как дела?", turkish: "Nasılsın?", pronunciation: "Kak dela?" },
  { id: 8, russian: "Доброе утро", turkish: "Günaydın", pronunciation: "Dobroye utro" },
  { id: 9, russian: "Спокойной ночи", turkish: "İyi geceler", pronunciation: "Spokoynoy noçi" },
  { id: 10, russian: "Я тебя люблю", turkish: "Seni seviyorum", pronunciation: "Ya tebya lyublyu" },
];
