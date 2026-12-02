import os

os.environ["CC_DATABASE_URL"] = "sqlite://"  # in-memory, set before the app modules load

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import create_app  # noqa: E402
from app.seed import reset  # noqa: E402


@pytest.fixture
def client():
    reset()
    with TestClient(create_app(seed_on_start=False)) as c:
        yield c


def as_(who: str) -> dict:
    return {"X-Clinician-Id": who}
