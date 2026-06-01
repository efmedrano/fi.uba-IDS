from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import random

from database import engine, get_db, Base
from models import Personaje
from schemas import PersonajeCreate, PersonajeResponse

Base.metadata.create_all(bind=engine)

app = FastAPI(title="D&D Character Creator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DADOS_HP = {
    "Guerrero": 8,
    "Clerigo":  6,
    "Ladron":   4,
    "Mago":     4,
}

CON_BONUS = {
    3: -3, 4: -2, 5: -2, 6: -1, 7: -1,
    8: 0,  9: 0,  10: 0, 11: 0, 12: 0,
    13: 1, 14: 1, 15: 1, 16: 2, 17: 2, 18: 3,
}

def calcular_hp(clase: str, constitucion: int) -> int:
    dado = DADOS_HP.get(clase, 6)
    hp = random.randint(1, dado) + CON_BONUS.get(constitucion, 0)
    return max(1, hp)


@app.get("/personajes", response_model=list[PersonajeResponse])
def listar_personajes(db: Session = Depends(get_db)):
    return db.query(Personaje).all()


@app.post("/personajes", response_model=PersonajeResponse, status_code=201)
def crear_personaje(data: PersonajeCreate, db: Session = Depends(get_db)):
    hp = calcular_hp(data.clase, data.constitucion)
    personaje = Personaje(**data.model_dump(), puntos_vida=hp)
    db.add(personaje)
    db.commit()
    db.refresh(personaje)
    return personaje


@app.get("/personajes/{personaje_id}", response_model=PersonajeResponse)
def obtener_personaje(personaje_id: int, db: Session = Depends(get_db)):
    personaje = db.query(Personaje).filter(Personaje.id == personaje_id).first()
    if not personaje:
        raise HTTPException(status_code=404, detail="Personaje no encontrado")
    return personaje


@app.delete("/personajes/{personaje_id}", status_code=204)
def eliminar_personaje(personaje_id: int, db: Session = Depends(get_db)):
    personaje = db.query(Personaje).filter(Personaje.id == personaje_id).first()
    if not personaje:
        raise HTTPException(status_code=404, detail="Personaje no encontrado")
    db.delete(personaje)
    db.commit()


@app.get("/tirar-dados")
def tirar_dados():
    def tres_d6():
        return sum(random.randint(1, 6) for _ in range(3))
    return {
        "fuerza":       tres_d6(),
        "destreza":     tres_d6(),
        "constitucion": tres_d6(),
        "inteligencia": tres_d6(),
        "sabiduria":    tres_d6(),
        "carisma":      tres_d6(),
    }
