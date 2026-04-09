import asyncio
from app.db.mongo import mongo

async def check_docs():
    await mongo.connect()
    db = mongo.db
    docs = await db['documents'].find().to_list(length=10)
    for doc in docs:
        print(f'Doc ID: {doc.get("doc_id")}')
        print(f'Clauses: {len(doc.get("clauses", []))}')
        print(f'Pages: {len(doc.get("pages", []))}')
        print(f'Summary: {bool(doc.get("summary"))}')
        print('---')
    await mongo.close()

if __name__ == "__main__":
    asyncio.run(check_docs())