import "./skeletonloader.css";
const SkeletonLoader = ({ count = 3 }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="skeleton-loader" />
    ))}
  </>
);

export default SkeletonLoader;