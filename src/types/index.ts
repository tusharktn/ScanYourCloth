export type GarmentStyle = 'saree' | 'suit';

export type RootStackParamList = {
  Home: undefined;
  Result: { imageUrl: string; style: GarmentStyle };
};
