import express from 'express';
import 'dotenv/config'
import cors from 'cors';
import { MongoClient } from 'mongodb';
import { ObjectId } from "mongodb";
const app = express();
const port = process.env.PORT||5000;
//middleware
app.use(express.json())
app.use(cors())


const client = new MongoClient( `mongodb://${process.env.DB_USER}:${process.env.DB_PASSWORD}@ac-fwcuazp-shard-00-00.spmeznp.mongodb.net:27017,ac-fwcuazp-shard-00-01.spmeznp.mongodb.net:27017,ac-fwcuazp-shard-00-02.spmeznp.mongodb.net:27017/?ssl=true&replicaSet=atlas-jk7dcn-shard-0&authSource=admin`);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}
connectToMongoDB();

 // Database
    const db = client.db("hireloopdb");

    // Collections
    const users = db.collection("users");
    const jobs = db.collection("jobs");

app.get('/users', async (req, res) => {
  const cursor=user.find({});
  const result=await cursor.toArray();
  res.send(result);
});

app.get("/jobs", async (req, res) => {
  try {
    const query = {};

    // 1. Job Type Filter
    if (req.query.jobType) {
      const types = Array.isArray(req.query.jobType)
        ? req.query.jobType
        : [req.query.jobType];

      query.jobType = { $in: types };
    }

    // 2. Remote / On-site Filter
    if (
      req.query.isRemote === "true" ||
      req.query.isRemote === "false"
    ) {
      query.isRemote = req.query.isRemote === "true";
    }

    // 3. Search Functionality
    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const searchText = req.query.search.trim();

      query.$or = [
        {
          title: {
            $regex: searchText,
            $options: "i",
          },
        },
        {
          responsibilities: {
            $regex: searchText,
            $options: "i",
          },
        },
        {
          requirements: {
            $regex: searchText,
            $options: "i",
          },
        },
      ];
    }

    // 4. Fetch Jobs from MongoDB
    const result = await jobs.find(query).toArray();

    res.status(200).send(result);

  } catch (error) {
    res.status(500).send({
      message: "Failed to fetch jobs",
    });
  }
});
app.get("/jobs/:id", async (req, res) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id))
      return res.status(400).send({ message: "Invalid job ID" });

    const result = await jobs.findOne({ _id: new ObjectId(id) });

    if (!result)
      return res.status(404).send({ message: "Job not found" });

    res.send(result);
  } catch (error) {
    res.status(500).send({ message: "Failed to fetch job details" });
  }
});


app.post('/jobs', async (req, res) => {
  const job = req.body;
  const result = await jobs.insertOne(job);
  res.send(result);
});

app.put('/jobs/:id', async (req, res) => {
  const id = req.params.id;
  const updatedJob = req.body;

  delete updatedJob._id;
  delete updatedJob.id;

  const result = await jobs.updateOne({ _id: new ObjectId(id) }, { $set: updatedJob });
  res.send(result);
});
app.delete('/jobs/:id', async (req, res) => {
  const id = req.params.id;
  const result = await jobs.deleteOne({ _id: new ObjectId(id) });
  res.send(result);
});

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(port, () => {
  console.log(`hireloop is running on port ${port}`);
});