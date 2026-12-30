const jwt = require("jsonwebtoken");
function authenticateUser(req, res, next){
     try{
          const token = req.cookies?.token;
          if(!token){
               return res.status(401).json({
                    message: "Unauthorized"
               })
          }

          const decoded = jwt.verify(
               token,
               process.env.JWT_SECRET
          )

          req.user = decoded;
          next();
     }
     catch(error){
          if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
               return res.status(401).json({
                    message: "Unauthorized"
               });
          }
          return res.status(500).json({
               message: "Error during authentication"
          });
     }
}

module.exports = {
     authenticateUser
};