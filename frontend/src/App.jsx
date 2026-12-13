
import { BrowserRouter, Route,Routes } from 'react-router-dom'
import './App.css'
import Dashboard from './common/Dashboard'
import Login from './common/Login'
import Signup from './common/Signup'

function App() {
  // const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
    <Routes>
      <Route path='/' element = {<Dashboard/>}/>
      <Route path='/login' element = {<Login/>}/>
      <Route path='signup' element = {<Signup/>}/>
    </Routes>
    </BrowserRouter>
  )
}

export default App
