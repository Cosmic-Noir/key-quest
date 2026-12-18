import React from "react";

import "./imageGallery.sass";

interface ImageGalleryProps {
  srcs: string[];
}

const ImageGallery: React.FC<ImageGalleryProps> = ({ srcs }) => {
  return (
    <div className="image-gallery-container" aria-hidden="true">
      {srcs.map((src, index) => (
        <img
          key={index}
          src={src}
          className={`image-gallery-image image-${index}`}
          alt=""
        />
      ))}
    </div>
  );
};

export default ImageGallery;
