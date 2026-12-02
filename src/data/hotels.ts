export interface Hotel {
  id: number;
  name: string;
  location: string;
  price: number;
  rating: number;
  image: string;
  description: string;
}

export const hotels: Hotel[] = [
  {
    id: 1,
    name: "Pearl Continental Hotel",
    location: "Karachi, Pakistan",
    price: 18000,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945",
    description:
      "Experience luxury and comfort with premium rooms and excellent hospitality.",
  },
  {
    id: 2,
    name: "Avari Towers",
    location: "Karachi, Pakistan",
    price: 15000,
    rating: 4.6,
    image:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb",
    description:
      "Enjoy comfortable accommodation with modern facilities and city views.",
  },
  {
    id: 3,
    name: "Movenpick Hotel",
    location: "Karachi, Pakistan",
    price: 20000,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d",
    description:
      "A premium hotel offering elegant rooms, dining and quality service.",
  },
  {
    id: 4,
    name: "Hotel One",
    location: "Lahore, Pakistan",
    price: 12000,
    rating: 4.5,
    image:
      "https://images.unsplash.com/photo-1564501049412-61c2a3083791",
    description:
      "A relaxing stay with comfortable rooms and convenient city access.",
  },
  {
    id: 5,
    name: "Serena Hotel",
    location: "Islamabad, Pakistan",
    price: 25000,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1582719508461-905c673771fd",
    description:
      "Discover a luxurious experience surrounded by beautiful architecture.",
  },
  {
    id: 6,
    name: "Ramada Plaza",
    location: "Karachi, Pakistan",
    price: 16000,
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1590490360182-c33d57733427",
    description:
      "Modern accommodation with convenient amenities for your stay.",
  },
];