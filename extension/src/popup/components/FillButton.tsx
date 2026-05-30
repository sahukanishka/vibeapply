import React, { useState } from "react";

interface Props {
  onClick: () => Promise<void>;
}

const FillButton: React.FC<Props> = ({ onClick }) => {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      await onClick();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className="btn btn-fill"
      onClick={handleClick}
      disabled={loading}
    >
      {loading ? (
        <>
          <span className="spinner" />
          Filling...
        </>
      ) : (
        "Fill Application"
      )}
    </button>
  );
};

export default FillButton;
