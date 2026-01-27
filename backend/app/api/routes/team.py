from sqlalchemy.orm import Session
from fastapi import Query, Depends, APIRouter, HTTPException
from pydantic import BaseModel
from app.schemas.types import TeamMember as TeamMemberSchema
from app.models import Member
from typing import List, Optional
from app.api.dependencies import get_db


router = APIRouter(prefix="/team", tags=["team"])


class TeamMemberUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    phone_number: Optional[str] = None
    wage: Optional[int] = None  # stored in cents


@router.get("/", response_model=List[TeamMemberSchema])
def get_members(db: Session = Depends(get_db)):
    return db.query(Member).all()


@router.get("/{member_id}", response_model=TeamMemberSchema)
def get_member(member_id: str, db: Session = Depends(get_db)):
    member = db.query(Member).filter(Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    return member


@router.put("/{member_id}", response_model=TeamMemberSchema)
def update_member(member_id: str, updates: TeamMemberUpdate, db: Session = Depends(get_db)):
    member = db.query(Member).filter(Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    update_data = updates.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(member, field, value)

    db.commit()
    db.refresh(member)
    return member





    

