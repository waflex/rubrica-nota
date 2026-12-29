import { describe, it, expect } from 'vitest'
import { calcularNota, calcularPuntajeAlumno, calcularEstadisticas, normalizarPuntaje } from '../../src/utils/calculations'

describe('calculations', () => {
  it('calcula puntaje total del alumno', () => {
    const alumno = { puntajes: { c1: 3, c2: '2' } }
    const criterios = [{ id: 'c1', puntajeMax: 5 }, { id: 'c2', puntajeMax: 5 }]
    expect(calcularPuntajeAlumno(alumno, criterios)).toBe(5)
  })

  it('calcula nota dentro de rango', () => {
    const scale = { nMin: 1, nMax: 7, nApr: 4, exigencia: 60 }
    const nota = calcularNota(30, scale, 50)
    expect(typeof nota).toBe('number')
    expect(nota).toBeGreaterThanOrEqual(scale.nMin)
    expect(nota).toBeLessThanOrEqual(scale.nMax)
  })

  it('calcula estadisticas básicas', () => {
    const alumnos = [
      { id: 'a1', nombre: 'A1', puntajes: { c1: 5 } },
      { id: 'a2', nombre: 'A2', puntajes: { c1: 2 } },
    ]
    const criterios = [{ id: 'c1', puntajeMax: 5 }]
    const scale = { nMin: 1, nMax: 7, nApr: 4, exigencia: 60 }
    const res = calcularEstadisticas(alumnos, criterios, scale)
    expect(res).toHaveProperty('stats')
    expect(res).toHaveProperty('promedio')
    expect(res.pMaxTotal).toBe(5)
  })
})

it("mantiene el 1 por defecto en el promedio hasta ingresar puntajes", () => {
  const escala = { nMin: 1, nMax: 7, nApr: 4, exigencia: 60 }
  const criterios = [{ id: "c1", puntajeMax: 10 }]
  const alumnos = [{ puntajes: {} }, { puntajes: { c1: 10 } }]
  const inicial = calcularEstadisticas(alumnos, criterios, escala)
  expect(inicial.stats.map(a => a.nota)).toEqual([1, 7])
  expect(inicial.promedio).toBe("4.0")
  alumnos[0].puntajes.c1 = 6
  expect(calcularEstadisticas(alumnos, criterios, escala).promedio).toBe("5.5")
})

it('limita puntajes superiores al criterio, negativos y datos antiguos sin alterar el original',()=>{
 const criterios=[{id:'c1',puntajeMax:40},{id:'c2',puntajeMax:10}];
 const alumno={puntajes:{c1:55,c2:-8}};
 const escala={nMin:1,nMax:7,nApr:4,exigencia:60};
 expect(normalizarPuntaje('55',40)).toBe(40);
 expect(normalizarPuntaje('-8',10)).toBe(0);
 expect(normalizarPuntaje('4.5',10)).toBe(4.5);
 expect(normalizarPuntaje('',10)).toBe('');
 expect(calcularPuntajeAlumno(alumno,criterios)).toBe(40);
 const r=calcularEstadisticas([alumno],criterios,escala);
 expect(r.stats[0].puntajes).toEqual({c1:40,c2:0});
 expect(alumno.puntajes).toEqual({c1:55,c2:-8});
});
