from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

DATATBASE_URL = "postgresql://postgres:Nirav567$.@localhost:5432/zaeflo_dev"
engine = create_engine(DATATBASE_URL)

sessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)