import ProductCard from './ProductCard';
import Loader from './Loader';

const ProductGrid = ({ products, loading }) => {
  if (loading) return <Loader />;

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-5">
        <div className="empty-state">
          <h4>No products found</h4>
          <p className="text-secondary">Try adjusting your search or filters</p>
        </div>
      </div>
    );
  }

  return (
    <div className="row g-4">
      {products.map((product) => (
        <div key={product._id} className="col-6 col-md-4 col-lg-3">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
};

export default ProductGrid;
