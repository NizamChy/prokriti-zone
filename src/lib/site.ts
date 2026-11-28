export const site = {
  name: "প্রকৃতি জোন",
  nameEn: "Prokriti Zone",
  tagline: "প্রকৃতির খাঁটি স্বাদ, আপনার দোরগোড়ায়",
  url: "https://prokritizone.com",
  // TODO: replace with the real numbers and links before launch.
  hotline: "01XXXXXXXXX",
  whatsapp: "8801XXXXXXXXX",
  email: "info@prokritizone.com",
  facebook: "https://facebook.com/",
  address: "ঢাকা, বাংলাদেশ",
};

export type DeliveryZone = { id: string; nameBn: string; charge: number };

export const deliveryZones: DeliveryZone[] = [
  { id: "inside-dhaka", nameBn: "ঢাকার ভিতরে", charge: 60 },
  { id: "sub-dhaka", nameBn: "ঢাকার আশেপাশে (সাব ঢাকা)", charge: 70 },
  { id: "outside-dhaka", nameBn: "ঢাকার বাইরে", charge: 100 },
];

export const getZone = (id: string) => deliveryZones.find((z) => z.id === id);
