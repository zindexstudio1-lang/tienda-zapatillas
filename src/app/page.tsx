import HeroCarousel from "@/components/HeroCarousel";
import ProductList from "@/components/ProductList";

export default function Home() {
  return (
    <div className="w-full pb-20">
      {/* Carrusel de Anuncios */}
      <HeroCarousel />
      
      {/* Catálogo de Productos con Filtros */}
      <ProductList />
    </div>
  );
}