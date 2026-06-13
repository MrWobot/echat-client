const DEG_TO_RAD=Math.PI/180;
export default class MathsHelper{
	static degToRad(deg){
		return deg*DEG_TO_RAD;
	}
	static getIntersectionPoint(line1Start, line1End, line2Start, line2End) {
		let x1 = line1Start[0];
		let y1 = line1Start[1];
		let x2 = line1End[0];
		let y2 = line1End[1];
		let x3 = line2Start[0];
		let y3 = line2Start[1];
		let x4 = line2End[0];
		let y4 = line2End[1];
		let determinant = (x1-x2)*(y3-y4) - (y1-y2)*(x3-x4);
		if (determinant == 0) {
		// The lines are parallel, there is no intersection
			return null;
		}
		else 
		{
			let x = ((x1*y2-y1*x2)*(x3-x4)-(x1-x2)*(x3*y4-y3*x4))/determinant;
			let y = ((x1*y2-y1*x2)*(y3-y4)-(y1-y2)*(x3*y4-y3*x4))/determinant;

			// Check if intersection point is within bounds of both line segments
			if (x < Math.min(x1, x2) || x > Math.max(x1, x2) || y < Math.min(y1, y2) || y > Math.max(y1, y2) ||
				x < Math.min(x3, x4) || x > Math.max(x3, x4) || y < Math.min(y3, y4) || y > Math.max(y3, y4)) {
				return null;
			} 
			else 
			{
				return [x, y];
			}
		}
	}
}