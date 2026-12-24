// const product = { name: "Laptop", price: 999.99 , platform: "Windows", Application: "Microsoft Office", version: "2021" };
// console.log(product.price);

//AND-&&, OR-||, NOT-!
// let a=20;
// let b=30;

// let c1= a>b;
// let c2 = a == 20;
// console.log("c1 || c2",c1 || c2);

//conditional statements-if

// let score = prompt("enter the score");
// let grade;

// if(score >= 90 && score <= 100){
//     grade = "A";
// }
// else if (score >=70 && score <=89){
//     grade = "B";
// }
// else if(score >=60 && score <=69){
//     grade = "C";
// }
// else if (score >=50 && score <=59){
//     grade = "D";
// }
// else if(score >=0 && score <=49){
//     grade = "F";
// }else{grade = "invalid"};

// console.log("grade is", grade);

//for loop
//sum of n numbers
//  let sum = 0;
// let n=100;
// for(let i=1;i<=n;i++)
// {
//     sum=sum+i;
   
// } console.log("sum is",sum);

//while loop
// let sum = 20;
// while(sum<=50){
//     console.log("javascript");
//     sum++;
// }

//do while loop
// let i=0;
// do{
//     console.log("javascript", i);i++;
// }while (i<=5);

//for of loop
// let str="javascript";
// let length=0;
// for(let i of str){
//     console.log("i=",i);
//     length++;
// }
// console.log("length of string is",length);

// //for in loop
// let student={
//     name:"sam",
//     class:"9th",
//     school:"new horison",
//     rollNo:21,
//     isPass:true
// };
// for(let i in student){
//     console.log(i);
// }


//print all even number 0 to 100
// let n = 0;
// for(let i = 0;i<=100;i++){
//     if(i%2===0){
//         console.log("even numbers from 0 to 100 are",i);
//     }
// }


// create a game where user has the guess the number until the user enters correct value

// let randomnumber = 40;
// let userguess = prompt("guess the number");
// if(userguess != randomnumber){
//     console.log("your guessed incorrect number",userguess);
// }else{
//     console.log("you guessed correct number",userguess);
    
// }

// let str = "welcome";
// let i = str.length;

// console.log("length of string is",i);

//prompt the user to enter full name, generate a username for them based on the input, start username with @, followed by their full name and ending with the fullname length.

let username = prompt("enter your full name");
let generateusername = "@"+username+username.length;
console.log("generated user name is", generateusername);