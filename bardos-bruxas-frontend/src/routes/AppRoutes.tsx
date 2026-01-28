// src/routes/AppRoutes.tsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";

import Login from "../pages/auth/Login";
import DashboardHome from "../pages/dashboard/Dashboard";

import Register from "../pages/auth/Register";

import Clientes from "../pages/dashboard/clientes/Clientes";
import CadastroCliente from "../pages/dashboard/clientes/CadastroCliente";
import EditarCliente from "../pages/dashboard/clientes/EditarCliente";

import Products from "../pages/dashboard/Products";
import CadastroProduto from "../pages/dashboard/CadastroProduto";
import CadastroProdutoAvancado from "../pages/dashboard/CadastroProdutoAvancado";

import Usuarios from "../pages/dashboard/usuarios/Usuarios";
import CadastrarUsuario from "../pages/dashboard/usuarios/CadastrarUsuario";
import EditarUsuario from "../pages/dashboard/usuarios/EditarUsuario";

import Carrinho from "../pages/dashboard/Carrinho";
import Checkout from "../pages/dashboard/Checkout";

import Relatorios from "../pages/dashboard/relatorios/Relatorios";
import Estoque from "../pages/dashboard/estoque/Estoque";

function RequireAuth({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

// 🔥 Permissão exclusiva para ADMIN
function RequireAdmin({ children }: { children: JSX.Element }) {
  const raw = localStorage.getItem("app_user");
  if (!raw) return <Navigate to="/login" replace />;

  const user = JSON.parse(raw);
  return user.role === "admin" ? (
    children
  ) : (
    <Navigate to="/dashboard" replace />
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardHome />} />

        <Route path="clientes" element={<Clientes />} />
        <Route path="clientes/cadastrar" element={<CadastroCliente />} />
        <Route path="clientes/editar/:id" element={<EditarCliente />} />

        <Route path="produtos" element={<Products />} />
        <Route path="produtos/cadastrar" element={<CadastroProduto />} />
        <Route
          path="produtos/cadastrar/mais"
          element={<CadastroProdutoAvancado />}
        />

        {/* 🔒 TODAS AS ROTAS ABAIXO SÃO SOMENTE ADMIN */}
        <Route
          path="relatorios"
          element={
            <RequireAdmin>
              <Relatorios />
            </RequireAdmin>
          }
        />
        <Route
          path="usuarios"
          element={
            <RequireAdmin>
              <Usuarios />
            </RequireAdmin>
          }
        />
        <Route
          path="usuarios/cadastrar"
          element={
            <RequireAdmin>
              <CadastrarUsuario />
            </RequireAdmin>
          }
        />
        <Route
          path="usuarios/editar/:id"
          element={
            <RequireAdmin>
              <EditarUsuario />
            </RequireAdmin>
          }
        />
        <Route path="estoque" element={<Estoque />} />
        <Route path="carrinho" element={<Carrinho />} />
        <Route path="checkout" element={<Checkout />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
