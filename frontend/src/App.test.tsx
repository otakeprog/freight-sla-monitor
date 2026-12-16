import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from './App'

describe('Torre de Controle Logístico', () => {
  it('renderiza a visão geral e permite navegar para cadastros de clientes', () => {
    render(<App />)
    expect(screen.getAllByText(/Visão Geral \/ KPIs/i).length).toBeGreaterThan(0)

    const clientesBtn = screen.getByRole('button', { name: /Clientes & CNPJ ROSA/i })
    fireEvent.click(clientesBtn)

    expect(screen.getAllByText(/CNPJ ROSA/i).length).toBeGreaterThan(0)
  })
})