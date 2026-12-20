import { generateWorld } from './generate'
import { demo } from './mock'

export const repository = demo
export const city = generateWorld(repository, 2049)
export const filesById = new Map(repository.files.map(file => [file.id, file]))
