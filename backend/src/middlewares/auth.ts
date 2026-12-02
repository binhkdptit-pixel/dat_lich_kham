import jwt from "jsonwebtoken";
//XÃ¡c minh JWT vÃ  gáº¯n User vÃ o req.user.



import { Request, Response, NextFunction } from "express";    //Má»Ÿ rá»™ng kiá»ƒu Express Request Ä‘á»ƒ TypeScript biáº¿t req.user chá»©a IUser.
import User, { IUser } from "../models/User";

// Cho phÃ©p dÃ¹ng req.user á»Ÿ má»i nÆ¡i
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}


//Header pháº£i báº¯t Ä‘áº§u báº±ng Bearer. Thiáº¿u thÃ¬ tráº£ 401.
export const auth = async (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "ChÆ°a Ä‘Äƒng nháº­p" });
  }

  //DÃ¹ng JWT_SECRET xÃ¡c minh chá»¯ kÃ½ vÃ  thá»i háº¡n token. 
  const token = header.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as {
      id: string;
    };
    //Payload cÃ³ id User.
    const user = await User.findById(payload.id);
    if (!user || !user.isActive) {
      return res
        .status(401)
        .json({ message: "TÃ i khoáº£n khÃ´ng há»£p lá»‡ hoáº·c Ä‘Ã£ bá»‹ khoÃ¡" });
    }
    req.user = user;
    next();
  } catch {
    //Token sai/háº¿t háº¡n tráº£ 401, khÃ´ng cháº¡y controller.
    return res
      .status(401)
      .json({ message: "Token khÃ´ng há»£p lá»‡ hoáº·c Ä‘Ã£ háº¿t háº¡n" });
  }
};

