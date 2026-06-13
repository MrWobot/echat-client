import LineType from '../enums/LineType';
import E from '../ui_core/E';
export default class Line {
	constructor({parentElement}){
		this._parentElement = parentElement;
		this._element = E.div('line');
		this.dispose = this.dispose.bind(this);
		this.setFromAndTo = this.setFromAndTo.bind(this);
		this._parentElement.appendChild(this._element);
	}
	get element(){
		return this._element;
	}
	set lineType(value){
		if(this._currentCssClass){
			this._element.classList.remove(this._currentCssClass);
		}
		if(!value)return;
		this._currentCssClass = LineType.getCssClass(value);
		this._element.classList.add(this._currentCssClass);
	}
	setFromAndTo(fromPosition, toPosition){
		let x, y, width, height;
		if(fromPosition[0]<toPosition[0]){
			x = fromPosition[0];
			width = toPosition[0] - fromPosition[0];
		}
		else{
			x = toPosition[0];
			width = fromPosition[0] - toPosition[0];
		}
		if(fromPosition[1]<toPosition[1]){
			y = fromPosition[1];
			height = toPosition[1] - fromPosition[1];
		}
		else{
			y = toPosition[1];
			height = fromPosition[1] - toPosition[1];
		}
		this._element.style.left=`${x}px`;
		this._element.style.top=`${y}px`;
		this._element.style.width=`${width}px`;
		this._element.style.height=`${height}px`;
	}
	dispose(){
		this._parentElement.removeChild(this._element);
	}
}