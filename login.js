router.post(
  "/login",
  [
    body("email").notEmpty().isEmail().withMessage("이메일 형식이 아닙니다."),
    body("password")
      .notEmpty()
      .isString()
      .withMessage("비밀번호를 입력하세요."),
    validate,
  ],
  async (req, res) => {
    const { email, password } = req.body;

    try {
      const sql = `SELECT * FROM users WHERE email = ?`;
      const [results] = await conn.query(sql, [email]);
      const loginUser = results[0];

      if (loginUser && loginUser.password === password) {
        // token 발급
        const token = jwt.sign(
          {
            email: loginUser.email,
            name: loginUser.name,
          },
          process.env.PRIVATE_KEY,
          {
            expiresIn: "5m",
            issuer: "taesong"
          },
        );

        res.cookie("token", token, {
          httpOnly: true,
        });

        res.status(200).json({
          message: `${loginUser.name}님 환영합니다.`,
        });
      } else {
        res.status(403).json({
          message: "이메일 또는 비밀번호가 틀렸습니다.",
        });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "서버 오류가 발생했습니다." });
    }
  },
);
