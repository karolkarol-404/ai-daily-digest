'use client'

import { useEffect, useRef, useCallback } from 'react'

interface Cell {
  x: number
  y: number
  visited: boolean
  walls: { top: boolean; right: boolean; bottom: boolean; left: boolean }
}

export default function MazeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const animationRef = useRef<number>()

  const generateMaze = useCallback((cols: number, rows: number): Cell[][] => {
    const maze: Cell[][] = []
    for (let y = 0; y < rows; y++) {
      maze[y] = []
      for (let x = 0; x < cols; x++) {
        maze[y][x] = {
          x,
          y,
          visited: false,
          walls: { top: true, right: true, bottom: true, left: true },
        }
      }
    }

    const stack: Cell[] = []
    const current = maze[0][0]
    current.visited = true
    stack.push(current)

    while (stack.length > 0) {
      const current = stack[stack.length - 1]
      const neighbors: { cell: Cell; direction: string }[] = []

      if (current.y > 0 && !maze[current.y - 1][current.x].visited) {
        neighbors.push({ cell: maze[current.y - 1][current.x], direction: 'top' })
      }
      if (current.x < cols - 1 && !maze[current.y][current.x + 1].visited) {
        neighbors.push({ cell: maze[current.y][current.x + 1], direction: 'right' })
      }
      if (current.y < rows - 1 && !maze[current.y + 1][current.x].visited) {
        neighbors.push({ cell: maze[current.y + 1][current.x], direction: 'bottom' })
      }
      if (current.x > 0 && !maze[current.y][current.x - 1].visited) {
        neighbors.push({ cell: maze[current.y][current.x - 1], direction: 'left' })
      }

      if (neighbors.length > 0) {
        const { cell: next, direction } = neighbors[Math.floor(Math.random() * neighbors.length)]
        
        if (direction === 'top') {
          current.walls.top = false
          next.walls.bottom = false
        } else if (direction === 'right') {
          current.walls.right = false
          next.walls.left = false
        } else if (direction === 'bottom') {
          current.walls.bottom = false
          next.walls.top = false
        } else if (direction === 'left') {
          current.walls.left = false
          next.walls.right = false
        }

        next.visited = true
        stack.push(next)
      } else {
        stack.pop()
      }
    }

    return maze
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const cellSize = 40
    const cols = Math.ceil(canvas.width / cellSize)
    const rows = Math.ceil(canvas.height / cellSize)
    const maze = generateMaze(cols, rows)

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('mousemove', handleMouseMove)

    const handleClick = (e: MouseEvent) => {
      const x = e.clientX
      const y = e.clientY
      
      // Create ripple effect
      const ripple = { x, y, radius: 0, maxRadius: 100, alpha: 1 }
      
      const animateRipple = () => {
        if (ripple.radius < ripple.maxRadius) {
          ripple.radius += 2
          ripple.alpha -= 0.02
          
          ctx.beginPath()
          ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2)
          ctx.strokeStyle = `rgba(6, 182, 212, ${ripple.alpha})`
          ctx.lineWidth = 2
          ctx.stroke()
          
          requestAnimationFrame(animateRipple)
        }
      }
      animateRipple()
    }
    window.addEventListener('click', handleClick)

    let time = 0
    const animate = () => {
      time += 0.005
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw maze walls with glow effect
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const cell = maze[y][x]
          const px = x * cellSize
          const py = y * cellSize

          // Calculate distance from mouse for interactive glow
          const dx = mouseRef.current.x - (px + cellSize / 2)
          const dy = mouseRef.current.y - (py + cellSize / 2)
          const distance = Math.sqrt(dx * dx + dy * dy)
          const maxDistance = 200
          const glowIntensity = Math.max(0, 1 - distance / maxDistance)

          ctx.strokeStyle = `rgba(6, 182, 212, ${0.1 + glowIntensity * 0.3})`
          ctx.lineWidth = 1 + glowIntensity * 2
          ctx.shadowBlur = glowIntensity * 10
          ctx.shadowColor = 'rgba(6, 182, 212, 0.5)'

          if (cell.walls.top) {
            ctx.beginPath()
            ctx.moveTo(px, py)
            ctx.lineTo(px + cellSize, py)
            ctx.stroke()
          }
          if (cell.walls.right) {
            ctx.beginPath()
            ctx.moveTo(px + cellSize, py)
            ctx.lineTo(px + cellSize, py + cellSize)
            ctx.stroke()
          }
          if (cell.walls.bottom) {
            ctx.beginPath()
            ctx.moveTo(px, py + cellSize)
            ctx.lineTo(px + cellSize, py + cellSize)
            ctx.stroke()
          }
          if (cell.walls.left) {
            ctx.beginPath()
            ctx.moveTo(px, py)
            ctx.lineTo(px, py + cellSize)
            ctx.stroke()
          }

          // Reset shadow
          ctx.shadowBlur = 0

          // Animated dots at intersections
          if (glowIntensity > 0.3) {
            const pulse = Math.sin(time * 3 + x * 0.5 + y * 0.5) * 0.5 + 0.5
            ctx.fillStyle = `rgba(6, 182, 212, ${glowIntensity * pulse * 0.6})`
            ctx.beginPath()
            ctx.arc(px, py, 2 + glowIntensity * 2, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }

      // Draw floating particles
      for (let i = 0; i < 20; i++) {
        const px = (Math.sin(time + i * 0.5) * 0.5 + 0.5) * canvas.width
        const py = (Math.cos(time * 0.7 + i * 0.3) * 0.5 + 0.5) * canvas.height
        const size = Math.sin(time * 2 + i) * 2 + 3
        
        ctx.fillStyle = `rgba(6, 182, 212, ${0.2 + Math.sin(time + i) * 0.1})`
        ctx.beginPath()
        ctx.arc(px, py, size, 0, Math.PI * 2)
        ctx.fill()
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('click', handleClick)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [generateMaze])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  )
}
