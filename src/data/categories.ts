/** `title` is the page's heading. `keywords` are extra words people may search for that aren't on the card. */
export const categories = [
  { id: 'flights', label: 'Flights', title: 'flight apps for travellers', blurb: 'Find fares and track your plane.', keywords: 'flight plane airline airport air ticket' },
  { id: 'stays', label: 'Stays', title: 'hotel and hostel apps', blurb: 'Hotels, hostels and homes.', keywords: 'hotel hostel accommodation room apartment booking' },
  { id: 'cabs', label: 'Cabs & cars', title: 'taxi and car hire apps', blurb: 'Taxis and ride-hailing that work where you are going.', keywords: 'cab taxi ride car rideshare airport transfer' },
  { id: 'transit', label: 'Local transport', title: 'metro and bus apps', blurb: 'Metros, buses and getting around town.', keywords: 'metro subway tram bus train public transit underground' },
  { id: 'trains', label: 'Trains & buses', title: 'train and bus booking apps', blurb: 'Travel between cities by rail, coach or ferry.', keywords: 'train rail railway bus coach ferry ticket' },
  { id: 'maps', label: 'Maps', title: 'map apps for travel', blurb: 'Find your way, with or without signal.', keywords: 'map navigation directions gps' },
  { id: 'translation', label: 'Translation', title: 'translation apps for travel', blurb: 'Read the menu and ask for directions.', keywords: 'translate translator language' },
  { id: 'money', label: 'Money', title: 'travel money apps', blurb: 'Convert, spend and split costs.', keywords: 'currency exchange forex card payment budget expense split' },
  { id: 'esim', label: 'eSIM & data', title: 'travel eSIM apps', blurb: 'Get online as soon as you land.', keywords: 'esim sim data internet roaming wifi' },
  { id: 'planning', label: 'Plan & pack', title: 'trip planning apps', blurb: 'Itineraries, packing lists and trip diaries.', keywords: 'plan planner itinerary packing luggage trip' },
  { id: 'explore', label: 'Food & things to do', title: 'food and activity apps', blurb: 'Tours, trails and places to eat.', keywords: 'tour activity attraction sightseeing hiking' },
  { id: 'safety', label: 'Safety', title: 'travel safety apps', blurb: 'Warnings, first aid and emergency help.', keywords: 'emergency sos police ambulance health' },
] as const;

export type Category = (typeof categories)[number];
export type CategoryId = Category['id'];

export const categoryIds = categories.map((category) => category.id);

export function getCategory(id: CategoryId): Category {
  return categories.find((category) => category.id === id)!;
}
