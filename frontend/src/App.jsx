
import { BrowserRouter, Route,Routes } from 'react-router-dom'
import './App.css'
import Dashboard from './common/Dashboard'
import Login from './common/Login'
import Signup from './common/Signup'
import Home from './Home'

function App() {
  // const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
    <Routes>
      {/* common routes */}
      <Route path='/' element = {<Dashboard/>}/>
      <Route path='/login' element = {<Login/>}/>
      <Route path='signup' element = {<Signup/>}/>


      <Route path='home' element = {<Home/>}/>


    </Routes>
    </BrowserRouter>
  )
}

export default App
