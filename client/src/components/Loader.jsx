const Loader = () => {
  return (
    <div className="loader-wrapper">
      <div className="loader-spinner">
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
      </div>
      <p className="loader-text">Loading...</p>
    </div>
  );
};

export default Loader;
