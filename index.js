import express from "express";
import dotenv from "dotenv";
import axios from "axios";
dotenv.config();
const app = express();
app.use(express.json());
const EMAIL=process.env.OFFICIAL_EMAIL;

app.get("/health",(req,res)=>{
    res.status(200).json({
        is_success:true,
        official_email: EMAIL
    });
});


const fibonacciSeries=(n)=>{
    const arr=[0,1];
    for(let i=2;i<n;i++){
        arr.push(arr[i-1]+arr[i-2]);
    }
    return arr.slice(0,n);
};


const isPrime=(num)=>{
    if(num<2)return false;
    for(let i=2;i*i<=num;i++){
        if(num%i===0)return false;
    }
    return true;
};



const gcd=(a,b)=>(b===0?a:gcd(b,a%b));
const lcm=(a,b)=>(a*b)/gcd(a,b);


app.post("/bfhl", async (req, res) => {
  try {
    const keys = Object.keys(req.body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
        message: "Only one key is allowed"
      });
    }

    const key = keys[0];
    const value = req.body[key];

    let data;

    switch (key) {
      case "fibonacci":
        if (!Number.isInteger(value) || value < 0)
          throw new Error("Invalid fibonacci input");
        data = fibonacciSeries(value);
        break;

      case "prime":
        if (!Array.isArray(value))
          throw new Error("Prime expects an array");
        data = value.filter(isPrime);
        break;

      case "lcm":
        if (!Array.isArray(value))
          throw new Error("LCM expects an array");
        data = value.reduce((a, b) => lcm(a, b));
        break;

      case "hcf":
        if (!Array.isArray(value))
          throw new Error("HCF expects an array");
        data = value.reduce((a, b) => gcd(a, b));
        break;

      case "AI":
        if (typeof value !== "string")
          throw new Error("AI expects a question string");

        const aiResponse = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            contents: [{ parts: [{ text: value }] }]
          }
        );

        data =
          aiResponse.data.candidates[0].content.parts[0].text
            .split(" ")[0];

        break;

      default:
        throw new Error("Invalid key");
    }

    res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data
    });

  } catch (error) {
    res.status(400).json({
      is_success: false,
      official_email: EMAIL,
      message: error.message
    });
  }
});

app.listen(process.env.PORT,()=>{
    console.log("Server running");
});