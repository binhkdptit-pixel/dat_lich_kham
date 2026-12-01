//Xác minh JWT và gắn User vào req.user.



import { Request, Response, NextFunction } from "express";    //Mở rộng kiểu Express Request để TypeScript biết req.user chứa IUser.
import User, { IUser } from "../models/User";

// Cho phép dùng req.user ở mọi nơi
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}


//Header phải bắt đầu bằng Bearer. Thiếu thì trả 401.
export const auth = async (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Chưa đăng nhập" });
  }

  //Dùng JWT_SECRET xác minh chữ ký và thời hạn token. 
  const token = header.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as {
      id: string;
    };
    //Payload có id User.
    const user = await User.findById(payload.id);
    if (!user || !user.isActive) {
      return res
        .status(401)
        .json({ message: "Tài khoản không hợp lệ hoặc đã bị khoá" });
    }
    req.user = user;
    next();
  } catch {
    //Token sai/hết hạn trả 401, không chạy controller.
    return res
      .status(401)
      .json({ message: "Token không hợp lệ hoặc đã hết hạn" });
  }
};
