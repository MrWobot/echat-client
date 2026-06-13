import E from '../../ui_core/E';
import getAbsolute from '../../ui_core/getAbsolute';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import DragManager from './DragManager';

export default function Corner({className, getConstraints, starting,
	setPosition, topElseBottom, leftElseRight, getX, getY, finished}){
	const self = this;
	this.getX = getX;
	this.getY = getY;
	const element = E.div('corner');
	element.classList.add(className);
	this.getElement = ()=>element;
	this.getConstraints = ()=> getConstraints(topElseBottom, leftElseRight);
	this.setPosition = setPosition;
	this.setVisible =(value)=>{
		element.style.display=value?'block':'none';
	};
	this.endDrag = finished;
	this.getAbsolutePosition=()=>getAbsolute(element);
	this._dragManager = new DragManager({handle:self, stopPropagation:true});
	this._dragManager.onStart = starting;
}