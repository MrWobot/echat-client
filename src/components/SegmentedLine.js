import ConnectionPathType from '../routing/ConnectionPathType';
import ConnectionSide from '../routing/ConnectionSide';
import Line from './Line';
import LineType from '../enums/LineType';
import _throwNotImplemented from '../errors/_throwNotImplemented';
export default class SegmentedLine {
	constructor({parentElement}){
		this._parentElement = parentElement;
		this._lines =[];
		this.update = this.update.bind(this);
		this._getNLinesNeeded = this._getNLinesNeeded.bind(this);
		this.getNLine = this.getNLine.bind(this);
		this._alterLinesLength = this._alterLinesLength.bind(this);
	}
	getNLine(n){
		return this._lines[n];
	}
	update({ 
			nodePositionA,
			nodePositionB,
			connectionSideA, 
			connectionSideB,
			connectionPathType,
			minDistanceOutOfNodeWherePossible
		}){
		if(minDistanceOutOfNodeWherePossible===undefined||minDistanceOutOfNodeWherePossible===null)minDistanceOutOfNodeWherePossible=30;
		const nLinesNeeded = this._getNLinesNeeded(connectionPathType);
		this._alterLinesLength(nLinesNeeded);
		const firstLine = this._lines[0];
		switch(connectionPathType){
			case ConnectionPathType.Horizontal:
				firstLine.setFromAndTo(nodePositionA, nodePositionB);
				firstLine.lineType = LineType.Horizontal;
			return;
			case ConnectionPathType.Vertical:
				firstLine.setFromAndTo(nodePositionA, nodePositionB);
				firstLine.lineType = LineType.Vertical;
			return;
			case ConnectionPathType.HorizontalVertical:
			{
				const midwayPosition = [nodePositionB[0], nodePositionA[1]];
				firstLine.setFromAndTo(nodePositionA, midwayPosition);
				firstLine.lineType = LineType.Horizontal;
				const secondLine = this._lines[1];
				secondLine.setFromAndTo(midwayPosition, nodePositionB);
				secondLine.lineType = LineType.Vertical;
			}
			return;
			case ConnectionPathType.VerticalHorizontal:
			{
				const midwayPosition = [nodePositionA[0], nodePositionB[1]];
				firstLine.setFromAndTo(nodePositionA, midwayPosition);
				firstLine.lineType = LineType.Vertical;
				const secondLine = this._lines[1];
				secondLine.setFromAndTo(midwayPosition, nodePositionB);
				secondLine.lineType = LineType.Horizontal;
				
			}
			return;
			case ConnectionPathType.HorizontalVerticalHorizontal:
			{
				let horizontalMidX;
				switch(connectionSideA){
					case ConnectionSide.Right:
						switch(connectionSideB){
							case ConnectionSide.Left:
								horizontalMidX = 0.5*(nodePositionA[0] + nodePositionB[0]);
								this._warnIfHorizontalMidXLessThanMinDistanceOutOfNodeWherePossible(minDistanceOutOfNodeWherePossible, horizontalMidX, nodePositionA[0]);
							break;
							case ConnectionSide.Right:
								horizontalMidX = (nodePositionA[0]<nodePositionB[0]?nodePositionB[0]:nodePositionA[0])+minDistanceOutOfNodeWherePossible;
								this._warnIfHorizontalMidXLessThanMinDistanceOutOfNodeWherePossible(minDistanceOutOfNodeWherePossible, horizontalMidX, nodePositionA[0]);
							break;
							default: 
								_throwNotImplemented();
							break;
						}
					break;
					case ConnectionSide.Left:
						switch(connectionSideB){
							case ConnectionSide.Left:
								horizontalMidX = (nodePositionA[0]>nodePositionB[0]?nodePositionB[0]:nodePositionA[0])-minDistanceOutOfNodeWherePossible
							break;
							case ConnectionSide.Right:
								horizontalMidX = 0.5*(nodePositionA[0] + nodePositionB[0]);
								this._warnIfHorizontalMidXLessThanMinDistanceOutOfNodeWherePossible();
							break;
							default: 
								_throwNotImplemented();
							break;
						}
					break;
				}
				const midwayPositionA = [horizontalMidX, nodePositionA[1]];
				const midwayPositionB= [horizontalMidX, nodePositionB[1]];
				firstLine.setFromAndTo(nodePositionA, midwayPositionA);
				firstLine.lineType = LineType.Horizontal;
				const secondLine = this._lines[1];
				secondLine.setFromAndTo(midwayPositionA, midwayPositionB);
				secondLine.lineType = LineType.Vertical;
				const thirdLine = this._lines[2];
				thirdLine.setFromAndTo(midwayPositionB, nodePositionB);
				thirdLine.lineType = LineType.Horizontal;
			}	
			return;
			case ConnectionPathType.VerticalHorizontalVertical:
			{
				let verticalMidY;
				switch(connectionSideA){
					case ConnectionSide.Bottom:
						switch(connectionSideB){
							case ConnectionSide.Top:
								verticalMidY = 0.5*(nodePositionA[1] + nodePositionB[1]);
								this._warnIfVerticalMidYLessThanMinDistanceOutOfNodeWherePossible(minDistanceOutOfNodeWherePossible, verticalMidY, nodePositionA[1]);
							break;
							case ConnectionSide.Bottom:
								verticalMidY = (nodePositionA[1]<nodePositionB[1]?nodePositionB[1]:nodePositionA[1])+minDistanceOutOfNodeWherePossible;
							break;
							default: 
								_throwNotImplemented();
							break;
						}
					break;
					case ConnectionSide.Top:
						switch(connectionSideB){
							case ConnectionSide.Top:
								verticalMidY = (nodePositionA[1]>nodePositionB[1]?nodePositionB[1]:nodePositionA[1])-minDistanceOutOfNodeWherePossible;
								this._warnIfVerticalMidYLessThanMinDistanceOutOfNodeWherePossible(minDistanceOutOfNodeWherePossible, verticalMidY, nodePositionA[1]);
							break;
							case ConnectionSide.Bottom:
								verticalMidY = 0.5*(nodePositionA[1] + nodePositionB[1]);
								this._warnIfVerticalMidYLessThanMinDistanceOutOfNodeWherePossible(minDistanceOutOfNodeWherePossible, verticalMidY, nodePositionA[1]);
							break;
							default: 
								_throwNotImplemented();
							break;
						}
					break;
				}
				const midwayPositionA = [nodePositionA[0], verticalMidY];
				const midwayPositionB = [nodePositionB[0], verticalMidY];
				firstLine.setFromAndTo(nodePositionA, midwayPositionA);
				firstLine.lineType = LineType.Vertical;
				const secondLine = this._lines[1];
				secondLine.setFromAndTo(midwayPositionA, midwayPositionB);
				secondLine.lineType = LineType.Horizontal;
				const thirdLine = this._lines[2];
				thirdLine.setFromAndTo(midwayPositionB, nodePositionB);
				thirdLine.lineType = LineType.Vertical;
			}
			return;
			default:
				throw new Error('Not Implemented');
		}
	}
	_warnIfHorizontalMidXLessThanMinDistanceOutOfNodeWherePossible(minDistanceOutOfNodeWherePossible, horizontalMidX, nodePositionAX){
		console.error(`Warning, the horizontalMidX value was gave a distance horizontally to the nodes of ${(horizontalMidX-nodePositionAX)} where as the minDistanceOutOfNodeWherePossible was ${minDistanceOutOfNodeWherePossible}`);
	}
	_warnIfVerticalMidYLessThanMinDistanceOutOfNodeWherePossible(minDistanceOutOfNodeWherePossible, verticalMidY, nodePositionAX){
		console.error(`Warning, the verticalMidY value was gave a distance vertically to the nodes of ${(verticalMidY-nodePositionAX)} where as the minDistanceOutOfNodeWherePossible was ${minDistanceOutOfNodeWherePossible}`);
	}
	_alterLinesLength(nLinesNeeded){
		if(this._lines.length<nLinesNeeded){
			do{
				this._lines.push(new Line({parentElement:this._parentElement}));
			}
			while(this._lines.length<nLinesNeeded);
		}
		else{
			while(this._lines.length>nLinesNeeded){
				const line = this._lines.splice(this._lines.length-1, 1)[0];
				line.dispose();
			}
		}
	}
	_getNLinesNeeded(connectionPathType){
		switch(connectionPathType){
			case ConnectionPathType.Vertical:
			case ConnectionPathType.Horizontal:
				return 1;
			case ConnectionPathType.VerticalHorizontal:
			case ConnectionPathType.HorizontalVertical:
				return 2;
			case ConnectionPathType.VerticalHorizontalVertical:
			case ConnectionPathType.HorizontalVerticalHorizontal:
				return 3;
			default:
				throw new Error('Not Implemented');
		}
	}
}
