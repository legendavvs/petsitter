const API_URL = import.meta.env.VITE_API_URL;

const MOCK_SITTERS = [
  {
    name: "Олена Коваленко",
    city: "Київ",
    pricePerDay: 400,
    animalTypes: ["dogs", "cats"],
    description: "Люблю тварин! Маю великий досвід догляду за собаками та котами. Живу біля парку, тому вашому улюбленцю буде де погуляти.",
    avatar: "👩"
  },
  {
    name: "Максим Шевченко",
    city: "Львів",
    pricePerDay: 500,
    animalTypes: ["dogs"],
    description: "Кінолог з 5-річним стажем. З радістю візьму вашого песика до себе на час вашої відпустки. Знаю основи дресирування.",
    avatar: "👨‍🦱"
  },
  {
    name: "Анна Бойко",
    city: "Одеса",
    pricePerDay: 300,
    animalTypes: ["cats"],
    description: "Обожнюю котиків. Гарантую спокійну атмосферу та багато уваги вашому пухнастику. Є власна кігтеточка та багато іграшок.",
    avatar: "👩‍🦰"
  },
  {
    name: "Дмитро Мельник",
    city: "Київ",
    pricePerDay: 450,
    animalTypes: ["dogs", "cats"],
    description: "Активний хлопець, люблю довгі прогулянки. З радістю догляну за вашим улюбленцем будь-якого розміру.",
    avatar: "👨‍🦰"
  }
];

export const seedMockSitters = async (token) => {
  let created = 0;
  for (const sitter of MOCK_SITTERS) {
    try {
      const res = await fetch(`${API_URL}/sitters`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(sitter),
      });
      if (res.ok) created++;
    } catch (e) {
      console.error("Error creating mock sitter:", e);
    }
  }
  return created;
};
