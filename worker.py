import asyncio
from workers import wsgi, WorkerEntrypoint
from app import app

_db_lock = asyncio.Lock()


class Default(WorkerEntrypoint):
    async def fetch(self, request):
        app.secret_key = self.env.SECRET_KEY
        app.config["SESSION_COOKIE_SECURE"] = (
            self.env.COOKIE_SECURE == "1"
        )

        async with _db_lock:
            return await wsgi.fetch(app, request, self.env)