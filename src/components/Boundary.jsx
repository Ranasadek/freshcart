import {Component} from 'react';
export default class Boundary extends Component{
 state={error:null};
 static getDerivedStateFromError(error){return {error}}
 render(){return this.state.error?<div className="state" role="alert"><h3>Something went wrong: {this.state.error.message}</h3><button onClick={()=>{location.hash='#/';location.reload()}}>Reload</button></div>:this.props.children}
}
