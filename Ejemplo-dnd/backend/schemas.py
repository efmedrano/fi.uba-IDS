from pydantic import BaseModel, Field

class PersonajeCreate(BaseModel):
    nombre:       str
    raza:         str
    clase:        str
    alineamiento: str
    fuerza:       int = Field(ge=3, le=18)
    destreza:     int = Field(ge=3, le=18)
    constitucion: int = Field(ge=3, le=18)
    inteligencia: int = Field(ge=3, le=18)
    sabiduria:    int = Field(ge=3, le=18)
    carisma:      int = Field(ge=3, le=18)

class PersonajeResponse(PersonajeCreate):
    id:          int
    puntos_vida: int

    model_config = {"from_attributes": True}
