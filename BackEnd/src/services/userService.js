import db from "../config/db.js";
import { v2 as cloudinary } from "cloudinary";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

let editProfileService = async (
  username,
  email,
  firstname,
  lastname,
  address,
  img,
  userId,
) => {
  try {
    // 1️⃣ Lấy dữ liệu cũ của user
    const [rows] = await db.execute("SELECT * FROM users WHERE id = ?", [
      userId,
    ]);

    if (!rows.length) {
      return { success: false, message: "User không tồn tại" };
    }

    const old = rows[0];

    // 2️⃣ Dùng dữ liệu mới nếu có, không thì giữ nguyên
    const newUsername = username?.trim() || old.username;
    const newEmail = email?.trim() || old.email;
    const newFirstname = firstname?.trim() || old.firstname;
    const newLastname = lastname?.trim() || old.lastname;
    const newAddress = address?.trim() || old.address;

    // 3️⃣ Nếu có ảnh mới → upload lên Cloudinary
    let imgUrl = old.image_url;

    if (img) {
      const upload = await cloudinary.uploader.upload(img.path, {
        resource_type: "image",
      });
      imgUrl = upload.secure_url;
    }

    // 4️⃣ Update dữ liệu vào DB
    await db.execute(
      `UPDATE users 
       SET username = ?, email = ?, firstname = ?, lastname = ?, address = ?, image_url = ?
       WHERE id = ?`,
      [
        newUsername,
        newEmail,
        newFirstname,
        newLastname,
        newAddress,
        imgUrl,
        userId,
      ],
    );

    return { success: true, message: "Cập nhật thành công" };
  } catch (e) {
    return { success: false, message: "Có lỗi xảy ra" };
  }
};

let userRegisterService = async (
  username,
  password,
  confirmPassword,
  email,
  firstname,
  lastname,
) => {
  try {
    if (
      !username ||
      !password ||
      !confirmPassword ||
      !email ||
      !firstname ||
      !lastname
    )
      return {
        succes: false,
        message: "Không được để trống thông tin !",
      };
    if (password !== confirmPassword)
      return { success: false, message: "Mật khẩu không khớp!" };

    const [existingUser] = await db.query(
      "select * from users where username = ? or email = ?",
      [username, email],
    );
    if (existingUser.length !== 0)
      return { success: false, message: "Tài khoản đã tồn tại !" };

    let salt = await bcrypt.genSalt(10);
    let hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await db.query(
      "insert into users (username, password, email, lastname, firstname) value(?,?,?,?,?)",
      [username, hashedPassword, email, lastname, firstname],
    );
    console.log(result);
    return { success: true, message: "Tạo tài khoản thành công !" };
  } catch (e) {
    return { success: false, message: "Có lỗi xảy ra" };
  }
};

let userLoginService = async (username, password) => {
  try {
    const [existingUser] = await db.query(
      "select * from users where username = ? ",
      [username],
    );
    if (existingUser.length === 0)
      return { success: false, message: "Tài khoản không tồn tại !" };

    let user = existingUser[0];

    let isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return {
        success: false,
        message: "Tài khoản hoặc mật khẩu không đúng !",
      };
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
      },
      process.env.JWT_SECRET,
      // { expiresIn: "1h" }
    );
    return {
      success: true,
      message: "Đăng nhập thành công!",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        partner: user.partner,
      },
    };
  } catch (e) {}
};

let updateMemoryService = async () => {
  try {
    if (!title && !content && !image_url && !created_at) {
      return { success: false, message: "Không có dữ liệu nào để cập nhật!" };
    }

    // Kiểm tra memory có tồn tại không
    const [check] = await db.query(
      "SELECT * FROM memories WHERE MemoryId = ?",
      [memoryId],
    );

    if (check.length === 0) {
      return { success: false, message: "Không tìm thấy kỷ niệm này!" };
    }

    // Cập nhật thông tin
    await db.query(
      `UPDATE memories 
       SET title = ?, content = ?, image_url = ?, created_at = ?
       WHERE MemoryId = ?`,
      [
        title || check[0].title,
        content || check[0].content,
        image_url || check[0].image_url,
        created_at || check[0].created_at,
        memoryId,
      ],
    );

    return {
      success: true,
      message: "Cập nhật kỷ niệm thành công!",
    };
  } catch (e) {
    return { success: false, message: "Có lỗi xảy ra" };
  }
};

let addMemoryService = async () => {
  try {
    if (!title && !content && !image_url && !created_at) {
      return {
        success: false,
        message: "Không có dữ liệu nào để cập nhật!",
      };
    }
    const [result] = await db.query(
      "insert into memories (user_id,partner_id,title, content, image_url, created_at) value (?,?,?,?,?,?)",
      [userId, partnerId, title, content, image_url, created_at],
    );

    return { success: true, message: "Thêm memory thành công." };
  } catch (e) {
    return { success: false, message: "Có lỗi xảy ra" };
  }
};

let getUserByIdService = async () => {
  try {
    let [row] = await db.query(
      "select lastname,firstname, address, email,image_url,partner from users where id = ?",
      [id],
    );
    if (row.length === 0)
      return {
        succes: false,
        message: "Không có người dùng này!",
        id,
      };
    let info = row[0];
    return { succes: true, info };
  } catch (e) {
    return { succes: false, message: "Có lỗi xảy ra" };
  }
};

let getMessageService = async (userId, partnerId) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM messages 
       WHERE (sender_id=? AND receiver_id=?) 
          OR (sender_id=? AND receiver_id=?)
       ORDER BY created_at ASC`,
      [userId, partnerId, partnerId, userId],
    );
    return rows;
  } catch (e) {
    return { succes: false, message: "Có lỗi xảy ra" };
  }
};

let getProfileByIdService = async (id) => {
  try {
    const query = `SELECT lastname,firstname, address, email,image_url,partner, COUNT(fr.id) AS totalFriends
      FROM users u
      LEFT JOIN friend_requests fr ON (u.id = fr.sender_id OR u.id = fr.receiver_id) 
           AND fr.status = 'accepted'
      WHERE u.id = ?
      GROUP BY u.id`;
    const [rows] = await db.query(query, [id]);
    if (rows.length === 0)
      return {
        success: false,
        message: "Không có người dùng này!",
        id,
      };
    let info = rows[0];
    return {
      success: true,
      info,
    };
  } catch (e) {
    return { success: false, message: "Có lỗi xảy ra" };
  }
};

export {
  editProfileService,
  userRegisterService,
  userLoginService,
  updateMemoryService,
  addMemoryService,
  getUserByIdService,
  getMessageService,
  getProfileByIdService,
};
