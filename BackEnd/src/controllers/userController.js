import db from "../config/db.js";

import {
  editProfileService,
  userRegisterService,
  userLoginService,
  updateMemoryService,
  addMemoryService,
  getMessageService,
  getProfileByIdService,
} from "../services/userService.js";

let editProfile = async (req, res) => {
  const { username, email, firstname, lastname, address } = req.body;
  const img = req.file;
  const userId = req.user.id;
  try {
    return res.json(
      await editProfileService(
        username,
        email,
        firstname,
        lastname,
        address,
        img,
        userId,
      ),
    );
  } catch (e) {
    console.log("Lỗi backend:", e);
    res.json({ success: false, message: e.message });
  }
};

let userRegister = async (req, res) => {
  try {
    const { username, password, confirmPassword, email, firstname, lastname } =
      req.body;
    return res.json(
      await userRegisterService(
        username,
        password,
        confirmPassword,
        email,
        firstname,
        lastname,
      ),
    );
  } catch (e) {
    res.status(500).json({ success: false, message: `Lỗi: ${e.message}` });
  }
};

let userLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    return res.json(await userLoginService(username, password));
  } catch (e) {
    res.status(500).json({ success: false, message: `Lỗi: ${e.message}` });
  }
};

let loadUserData = async (req, res) => {
  try {
    const { id } = req.user;
    let profile = await db.query(
      "select lastname,firstname, address, email,image_url,partner from users where id = ? ",
      [id],
    );
    res.json({ success: true, profile });
  } catch (e) {
    res.json({ success: false });
  }
};

let getAllUser = async (req, res) => {
  try {
    let allUser = await db.execute(
      "select u1.id, u1.username, u1.email,u1.lastname, u1.firstname,u1.image_url,u2.lastname AS partner_lastname, u2.firstname AS partner_firstname,u2.image_url AS partner_image_url  from users u1 left join users u2 on u1.partner = u2.id",
    );
    res.json({ success: true, allUser });
  } catch (e) {
    res.json({ success: false });
  }
};

let getMemories = async (req, res) => {
  try {
    const { id } = req.user;
    let [memories] = await db.query(
      "SELECT MemoryId, title, content, DATE_FORMAT(created_at, '%Y-%m-%d') as created_at, user_id, partner_id FROM memories join users on user_id = id WHERE user_id = ? or partner = ?",
      [id, id],
    );

    res.json({ success: true, memories });
  } catch (e) {
    res.json({ success: false });
  }
};

let updateMemory = async (req, res) => {
  try {
    const memoryId = req.params.id;
    const { title, content, image_url, created_at } = req.body;
    const userId = req.user.id; // nếu bạn có JWT middleware
    return res.json(
      await updateMemoryService(
        memoryId,
        title,
        content,
        image_url,
        created_at,
        userId,
      ),
    );
  } catch (error) {
    res.json({
      success: false,
      message: "Lỗi server khi cập nhật kỷ niệm.",
    });
  }
};

let addMemory = async (req, res) => {
  try {
    const { title, content, image_url, created_at } = req.body;
    const userId = req.user?.id;
    const partnerId = req.user?.partner;
    return res.json(
      await addMemoryService(
        title,
        content,
        image_url,
        created_at,
        userId,
        partnerId,
      ),
    );
  } catch (e) {
    res.json({ success: false, message: e });
  }
};

let getMessage = async (req, res) => {
  const { userId, partnerId } = req.params;
  try {
    return res.json(await getMessageService(userId, partnerId));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

let getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    return res.json(await getUserByIdService(id));
  } catch (e) {
    res.json({ succes: false, message: `Lỗi từ backend: ${e.message}` });
  }
};

let getLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(
      "SELECT latitude, longitude, updated_at FROM locations WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1",
      [id],
    );
    res.json({ success: true, data: rows[0] });
  } catch (e) {
    res.json({ succes: false, message: e });
  }
};

let getProfileById = async (req, res) => {
  const { id } = req.params;
  try {
    return res.json(await getProfileByIdService(id));
  } catch (e) {
    res.json({ success: false, message: `Lỗi từ backend: ${e.message}` });
  }
};

export {
  userRegister,
  userLogin,
  loadUserData,
  getAllUser,
  getMemories,
  updateMemory,
  addMemory,
  getMessage,
  getUserById,
  getLocation,
  editProfile,
  getProfileById,
};
