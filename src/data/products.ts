export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number; // Opcional: Para mostrar tachado si hay descuento
  images: string[];
  sizes: number[];
  colors?: string[]; // Opcional: Si no lo mandamos, ocultamos el selector
  isNew?: boolean; // Opcional: Para ponerle una etiquetita de "Nuevo"
}

export const products: Product[] = [
  {
    id: "1",
    name: "Nike Air Force 1 '07",
    brand: "Nike",
    price: 350.00,
    images: [
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80" 
    ],
    sizes: [38, 39, 40, 41, 42, 43],
    colors: ["#FFFFFF", "#000000"], // Este producto sí mostrará selector de color
    isNew: true
  },
  {
    id: "2",
    name: "Nike Dunk Low Retro Panda",
    brand: "Nike",
    price: 420.00,
    originalPrice: 480.00,
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"
    ],
    sizes: [39, 40, 42],
    // Al no pasarle la propiedad "colors", el componente sabrá que no debe mostrar el selector
  }
];