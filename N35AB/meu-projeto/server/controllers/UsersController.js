// server/controllers/UsersController.js
import Users from '../models/Users.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const listarUsers = async (req, res) => {
  try {
    // Suporte a paginação
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Suporte a filtros
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.ativo !== undefined) filter.ativo = req.query.ativo === 'true';

    // Suporte a busca
    if (req.query.search) {
      filter.$or = [
        { nome: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const users = await Users.find(filter)
      .select('-senha') // Não retorna a senha
      .limit(limit)
      .skip(skip)
      .sort({ criadoEm: -1 });

    const total = await Users.countDocuments(filter);

    res.json({
      usuarios: users,
      paginacao: {
        pagina: page,
        limite: limit,
        total,
        totalPaginas: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    res.status(500).json({ 
      erro: 'Erro ao listar usuários', 
      detalhes: error.message 
    });
  }
};

export const criarUsers = async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    // Validações
    if (!nome || !email || !senha) {
      return res.status(400).json({ 
        erro: 'Todos os campos são obrigatórios',
        campos: { nome, email, senha: senha ? '***' : undefined }
      });
    }

    // Validação de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ erro: 'E-mail inválido' });
    }

    // Validação de senha (mínimo 6 caracteres)
    if (senha.length < 6) {
      return res.status(400).json({ 
        erro: 'A senha deve ter no mínimo 6 caracteres' 
      });
    }

    // Verifica se o usuário já existe
    const usuarioExistente = await Users.findOne({ email });
    if (usuarioExistente) {
      return res.status(400).json({ erro: 'Este e-mail já está cadastrado.' });
    }

    // Cria o hash da senha
    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(senha, salt);

    // Cria o novo usuário com a senha criptografada
    const novoUsuario = new Users({
      nome,
      email,
      senha: senhaHash,
    });

    await novoUsuario.save();

    res.status(201).json({ 
      mensagem: 'Usuário criado com sucesso!',
      usuario: {
        id: novoUsuario._id,
        nome: novoUsuario.nome,
        email: novoUsuario.email,
        type: novoUsuario.type
      }
    });

  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ erro: 'Este e-mail já está cadastrado.' });
    }
    
    res.status(500).json({ 
      erro: 'Erro no servidor ao criar usuário.',
      detalhes: error.message 
    });
  }
};



export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validações
    if (!email || !password) {
      return res.status(400).json({ 
        erro: 'E-mail e senha são obrigatórios' 
      });
    }

    const user = await Users.findOne({ email });
    if (!user) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    // Verifica se o usuário está ativo
    if (!user.ativo) {
      return res.status(403).json({ erro: 'Usuário inativo. Contate o administrador.' });
    }

    const isMatch = await bcrypt.compare(password, user.senha);
    if (!isMatch) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    // Gera o token (JWT)
    const payload = {
      userId: user._id,
      type: user.type
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Retorna o token e os dados do usuário
    res.json({
      mensagem: 'Login realizado com sucesso',
      token,
      user: {
        id: user._id,
        name: user.nome,
        email: user.email,
        type: user.type
      }
    });

  } catch (error) {
    console.error('Erro ao fazer login:', error);
    res.status(500).json({ 
      erro: 'Erro no servidor ao fazer login.',
      detalhes: error.message 
    });
  }
};

export const editarUsers = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, senha, type, ativo } = req.body;

    if (!id || id.length !== 24) {
      return res.status(400).json({ erro: 'ID inválido' });
    }

    const updateData = {};
    if (nome) updateData.nome = nome;
    if (email) {
      // Validação de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ erro: 'E-mail inválido' });
      }
      updateData.email = email;
    }
    if (senha) {
      // Validação de senha
      if (senha.length < 6) {
        return res.status(400).json({ 
          erro: 'A senha deve ter no mínimo 6 caracteres' 
        });
      }
      // Criptografa a nova senha
      const salt = await bcrypt.genSalt(10);
      updateData.senha = await bcrypt.hash(senha, salt);
    }
    if (type) {
      if (!['user', 'admin'].includes(type)) {
        return res.status(400).json({ erro: 'Tipo de usuário inválido' });
      }
      updateData.type = type;
    }
    if (ativo !== undefined) updateData.ativo = ativo;

    const user = await Users.findByIdAndUpdate(
      id, 
      updateData, 
      { new: true, runValidators: true }
    ).select('-senha');

    if (!user) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    res.json({ 
      mensagem: 'Usuário atualizado com sucesso',
      usuario: user 
    });
  } catch (error) {
    console.error('Erro ao editar usuário:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ erro: 'Este e-mail já está cadastrado.' });
    }
    
    res.status(500).json({ 
      erro: 'Erro ao editar usuário',
      detalhes: error.message 
    });
  }
}

