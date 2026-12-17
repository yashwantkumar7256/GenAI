import {ChatGroq} from "@langchain/groq"
import dotenv from "dotenv"
import {tool ,createAgent}   from "langchain"

import rl from "readline/promises"
import { read } from "fs"
import * as z from "zod"
import fs from "fs/promises"
import { describe } from "zod/v4/core"

dotenv.config()


const events=  [];

const createEvent= tool(
    async({
        date,description})=>{
        events.push({date,description})
        await fs.writeFile("events.json", JSON.stringify(events))
        return "event created successfully"
        },
        {
            name:"createEvent",
            description:"create new event in user's calendar",
            schema:z.object({
                date:z.string(),
                description:z.string()
            })
        }
)
const listEvents = tool(
    async ({ }) => {
        return await fs.readFile("events.json", "utf-8")
    },
    {
        name: "listEvents",
        description: "List all events in user's calendar",
        schema: z.object({})
    }
)



const readline=rl.createInterface({
    input:process.stdin,
    output:process.stdout
})

const model =new ChatGroq({
    model:"openai/gpt-oss-120b",
    apiKey:process.env.LLMKEY
    
})

const agent =createAgent({
    model:model,
    tools:[createEvent,listEvents]
})



while(true){
    const userInput=await readline.question("enter your question: ");

    const stream= await model.stream([
        {
            role:"user",
            content:userInput
        }
    ])
    for await(const chunk of stream){
        process.stdout.write(chunk.content)
    }
   
    process.stdout.write("\n")
}