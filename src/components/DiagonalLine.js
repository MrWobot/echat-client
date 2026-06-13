import ConnectionPathType from '../routing/ConnectionPathType';
import ConnectionSide from '../routing/ConnectionSide';
import Line from './Line';
import LineType from '../enums/LineType';
import E from '../ui_core/E';
import _throwNotImplemented from '../errors/_throwNotImplemented';
import './DiagonalLine.css';
export default class DiagonalLine {
	constructor({parentElement}){
		this.setVisible = this.setVisible.bind(this);
		this.update = this.update.bind(this);
		this.dispose = this.dispose.bind(this);
		this._parentElement = parentElement;
		this._element= E.div('diagonal-line');
		this._innerElement = E.div('inner');
		this._innermostElement = E.div('innermost');
		this._element.appendChild(this._innerElement);
		this._innerElement.appendChild(this._innermostElement);
		this._parentElement.appendChild(this._element);
	}
	get element(){
		return this._element;
	}
	setVisible(value){
		if(value)
			this._element.classList.add('visible');
		else
			this._element.classList.remove('visible');
	}
	update({ 
		nodePositionA,
		nodePositionB,
	}){
		const dX = nodePositionB[0]-nodePositionA[0];
		const dY = nodePositionB[1]-nodePositionA[1];
		const angleDegrees = (180*Math.atan2(dY, dX)/Math.PI);
		const magnitude = Math.sqrt(Math.pow(dX, 2)+Math.pow(dY, 2));
		this._innermostElement.style.width = `${magnitude}px`;
		this._innerElement.style.transform = `rotate(${angleDegrees}deg)`;
		this._element.style.left = `${nodePositionA[0]}px`;
		this._element.style.top = `${nodePositionA[1]}px`;
	}
	dispose(){
		this._parentElement.removeChild(this._element);
	}
}
