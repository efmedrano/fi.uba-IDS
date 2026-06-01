from sqlalchemy import Column, Integer, String
from database import Base

class Personaje(Base):
    __tablename__ = "personajes"

    id           = Column(Integer, primary_key=True, index=True)
    nombre       = Column(String, nullable=False)
    raza         = Column(String, nullable=False)
    clase        = Column(String, nullable=False)
    alineamiento = Column(String, nullable=False)
    fuerza       = Column(Integer, nullable=False)
    destreza     = Column(Integer, nullable=False)
    constitucion = Column(Integer, nullable=False)
    inteligencia = Column(Integer, nullable=False)
    sabiduria    = Column(Integer, nullable=False)
    carisma      = Column(Integer, nullable=False)
    puntos_vida  = Column(Integer, nullable=False)
