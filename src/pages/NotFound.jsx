import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-primary-600">404</h1>
        <p className="text-xl text-gray-600 mt-4">Página no encontrada</p>
        <Link to="/" className="btn-primary mt-6 inline-block">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
