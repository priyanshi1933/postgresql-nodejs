const { Client } = require("pg");
const express = require("express");

const app = express();
app.use(express.json());

const con = new Client({
  host: "localhost",
  user: "postgres",
  port: 5432,
  password: "root",
  database: "bankdb",
});

con.connect().then(() => console.log("connected"));

con.query("Select * from employees", (err, res) => {
  if (!err) {
    console.log(res.rows);
  } else {
    console.log(err.message);
  }
  con.end;
});

app.post("/postData", (req, res) => {
  const { fname, lname, email, dept, salary, hire_date } = req.body;
  const insert_query =
    "INSERT INTO employees(fname,lname,email,dept,salary,hire_date) VALUES($1,$2,$3,$4,$5,$6)";
  con.query(
    insert_query,
    [fname, lname, email, dept, salary, hire_date],
    (err, result) => {
      if (err) {
        res.send(err);
      } else {
        console.log(result);
        res.send("POSTED DATA");
      }
    },
  );
});

app.post("/postList", async (req, res) => {
  const dataList = req.body;
  try {
    for (const item of dataList) {
      const { fname, lname, email, dept, salary, hire_date } = item;
      await con.query(
        "INSERT INTO employees(fname,lname,email,dept,salary,hire_date) VALUES($1,$2,$3,$4,$5,$6)",
        [fname, lname, email, dept, salary, hire_date],
      );
    }
    res.send("POSTED");
  } catch (error) {
    res.send(error);
  }
});

app.get('/fetchData',(req,res)=>{
    const fetch_query="Select * from employees";
    con.query(fetch_query,(err,result)=>{
        if(err){
            res.send(err);
        }else{
            res.send(result.rows);
        }
    })
});

app.get('/fetchById/:id',(req,res)=>{
    const emp_id=req.params.id;
    const fetch_query="Select * from employees where emp_id=$1";
    con.query(fetch_query,[emp_id],(err,result)=>{
        if(err){
            res.send(err);
        }else{
            res.send(result.rows[0]);
        }
    })
});

app.put('/update/:id',(req,res)=>{
    const emp_id=req.params.id;
    const fname=req.body.fname;
    const lname=req.body.lname;
    const email=req.body.email;
    const dept=req.body.dept;
    const salary=req.body.salary;
    const hire_date=req.body.hire_date;
    const update_query="UPDATE employees SET fname=$1,lname=$2,email=$3,dept=$4,salary=$5,hire_date=$6 WHERE emp_id=$7";
    con.query(update_query,[fname, lname, email, dept, salary, hire_date,emp_id],(err,result)=>{
        if(err){
            res.send(err);
        }else{
            res.send("UPDATED");
        }
    })
});

app.delete('/delete/:id',(req,res)=>{
    const emp_id=req.params.id;
    const delete_query='Delete from employees where emp_id=$1';
    con.query(delete_query,[emp_id],(err,result)=>{
        if(err){
            res.send(err);
        }else{
            res.send("Deleted");
        }
    })
});

app.get('/minmax',(req,res)=>{
    const query='SELECT MIN(salary) AS min_value, MAX(salary) AS max_value FROM employees';
    con.query(query,(err,result)=>{
        if(err){
            res.send(err);
        }else{
            console.log(result.rows[0]);
            const {min_value, max_value}=result.rows[0];
            res.send({"min":min_value,"max":max_value});
        }
    })
})

app.listen(3000, () => {
  console.log("server is running...");
});
